// Aula 12: o cliente HTTP. Token só na memória, 401 encerra a sessão, erro vira ErroDaArena.
// Normais: entrar, listar, jogar, sair. Limites: a barra no fim do endereço, o id com "/", o 401 de quem nem entrou.
// Inválidos: senha errada, partida que não existe, lance ilegal, erro sem JSON, a rede que cai.
import { describe, expect, it, vi } from "vitest";
import { ClienteArena, ErroDaArena } from "../../app/src/rede/cliente.ts";
import { fetchFalso, problema, type Pedido } from "../apoio/servidor-falso.ts";

const BASE = "http://arena.teste/api/v1";
const partida = { id: "p1", jogo: "damas", assentos: [], situacao: { terminou: false, vencedores: [] }, numero: 0,
  estado: { jogo: "damas", tabuleiro: [], vez: 0 } };

function arena(extra: (p: Pedido) => { status: number; corpo?: unknown } | undefined = () => undefined) {
  return fetchFalso(p => {
    const r = extra(p);
    if (r) return r;
    if (p.metodo === "POST" && p.caminho === "/api/v1/sessoes") {
      const { apelido, senha } = p.corpo as { apelido: string; senha: string };
      return apelido === "ana" && senha === "senha-boa-123" ? { status: 200, corpo: { token: "tok-ana", expiraEm: "2026-12-31T00:00:00Z" } }
        : problema(401, "/erros/entrada-recusada", "Apelido ou senha não conferem");
    }
    if (p.cabecalhos.get("authorization") !== "Bearer tok-ana") return problema(401, "/erros/sem-sessao", "Entre de novo");
    if (p.caminho === "/api/v1/jogadores/ana") return { status: 200, corpo: { apelido: "ana", papel: "jogador", elo: {} } };
    if (p.caminho.startsWith("/api/v1/partidas?")) return { status: 200, corpo: [partida] };
    if (p.caminho === "/api/v1/partidas/p1" && p.metodo === "GET") return { status: 200, corpo: partida };
    if (p.caminho === "/api/v1/partidas/p1/lances") return { status: 201, corpo: { tipo: "lance", partida: "p1", numero: 1,
      lance: { numero: 1, assento: 0, lance: { jogo: "damas", de: 22, para: 18, texto: "22-18" }, em: "2026-12-24T12:00:00Z" } } };
    if (p.caminho === "/api/v1/partidas/zz") return problema(404, "/erros/nao-encontrado", "Partida não encontrada");
    return problema(500, "/erros/interno", "?");
  });
}

describe("entrar", () => {
  it("guarda o token e manda Authorization nos pedidos seguintes", async () => {
    const s = arena();
    const c = new ClienteArena(BASE, { fetch: s.fetch });
    expect(c.entrou).toBe(false);
    await c.entrar("ana", "senha-boa-123");
    expect(c.entrou).toBe(true);
    expect((await c.eu()).apelido).toBe("ana");
    expect(s.pedidos.at(-1)!.cabecalhos.get("authorization")).toBe("Bearer tok-ana");
  });
  it("não guarda o token no localStorage nem no sessionStorage", async () => {
    const guardar = vi.spyOn(Storage.prototype, "setItem");
    const c = new ClienteArena(BASE, { fetch: arena().fetch });
    await c.entrar("ana", "senha-boa-123");
    expect(guardar).not.toHaveBeenCalled();
    expect(JSON.stringify({ ...localStorage })).not.toContain("tok-ana");
    guardar.mockRestore();
  });
  it("senha errada rejeita com o problema da Arena", async () => {
    const c = new ClienteArena(BASE, { fetch: arena().fetch });
    const erro = await c.entrar("ana", "errada").catch(e => e);
    expect(erro).toBeInstanceOf(ErroDaArena);
    expect(erro.problema.status).toBe(401);
    expect(c.entrou).toBe(false);
  });
  it("sair esquece o token", async () => {
    const c = new ClienteArena(BASE, { fetch: arena().fetch });
    await c.entrar("ana", "senha-boa-123");
    c.sair();
    expect(c.entrou).toBe(false);
  });
  it("depois de sair, o pedido vai sem Authorization", async () => {
    const s = arena();
    const c = new ClienteArena(BASE, { fetch: s.fetch });
    await c.entrar("ana", "senha-boa-123");
    c.sair();
    await c.eu().catch(() => undefined);
    expect(s.pedidos.at(-1)!.cabecalhos.has("authorization")).toBe(false);
  });
  it("o endereço com barra no fim não dobra a barra", async () => {
    const s = arena();
    const c = new ClienteArena(BASE + "/", { fetch: s.fetch });
    await c.entrar("ana", "senha-boa-123");
    await c.eu();
    expect(s.pedidos.map(p => p.caminho)).toEqual(["/api/v1/sessoes", "/api/v1/jogadores/ana"]);
  });
});

describe("a sessão que expira", () => {
  it("401 esquece o token e chama aoSairDaSessao", async () => {
    let expirou = false;
    const s = arena(p => (expirou && p.caminho === "/api/v1/jogadores/ana" ? problema(401, "/erros/sem-sessao", "Entre de novo") : undefined));
    const aoSair = vi.fn();
    const c = new ClienteArena(BASE, { fetch: s.fetch, aoSairDaSessao: aoSair });
    await c.entrar("ana", "senha-boa-123");
    expirou = true;
    await expect(c.eu()).rejects.toBeInstanceOf(ErroDaArena);
    expect(aoSair).toHaveBeenCalledTimes(1);
    expect(c.entrou).toBe(false);
  });
  it("a senha errada é 401, mas não encerra sessão nenhuma", async () => {
    const aoSair = vi.fn();
    const c = new ClienteArena(BASE, { fetch: arena().fetch, aoSairDaSessao: aoSair });
    await expect(c.entrar("ana", "errada")).rejects.toBeInstanceOf(ErroDaArena);
    expect(aoSair).not.toHaveBeenCalled();
  });
});

describe("as partidas", () => {
  it("lista a página pedida", async () => {
    const s = arena();
    const c = new ClienteArena(BASE, { fetch: s.fetch });
    await c.entrar("ana", "senha-boa-123");
    expect(await c.partidas(2)).toHaveLength(1);
    expect(s.pedidos.at(-1)!.caminho).toBe("/api/v1/partidas?pagina=2");
  });
  it("joga um lance com o número e o lance no corpo", async () => {
    const s = arena();
    const c = new ClienteArena(BASE, { fetch: s.fetch });
    await c.entrar("ana", "senha-boa-123");
    const e = await c.jogar("p1", { numero: 1, lance: { jogo: "damas", de: 22, para: 18 } });
    expect(e).toMatchObject({ tipo: "lance", numero: 1, lance: { numero: 1, lance: { texto: "22-18" } } });
    const ultimo = s.pedidos.at(-1)!;
    expect(ultimo.metodo).toBe("POST");
    expect(ultimo.cabecalhos.get("content-type")).toMatch(/application\/json/);
    expect(ultimo.corpo).toEqual({ numero: 1, lance: { jogo: "damas", de: 22, para: 18 } });
  });
  it("partida que não existe vira ErroDaArena com o tipo do problema", async () => {
    const c = new ClienteArena(BASE, { fetch: arena().fetch });
    await c.entrar("ana", "senha-boa-123");
    const erro = await c.partida("zz").catch(e => e);
    expect(erro).toBeInstanceOf(ErroDaArena);
    expect(erro.problema.type).toBe("/erros/nao-encontrado");
  });
  it("o id vai codificado no caminho", async () => {
    const s = arena();
    const c = new ClienteArena(BASE, { fetch: s.fetch });
    await c.entrar("ana", "senha-boa-123");
    await c.partida("a/b?c").catch(() => undefined);
    expect(s.pedidos.at(-1)!.caminho).toBe("/api/v1/partidas/a%2Fb%3Fc");
  });
  it("o lance ilegal (422) chega com os lances legais do problema", async () => {
    const legais = [{ jogo: "damas", de: 21, para: 17 }];
    const s = arena(p => (p.caminho === "/api/v1/partidas/p1/lances"
      ? { status: 422, corpo: { type: "/erros/lance-ilegal", title: "Lance ilegal", status: 422, lancesLegais: legais } } : undefined));
    const c = new ClienteArena(BASE, { fetch: s.fetch });
    await c.entrar("ana", "senha-boa-123");
    const erro = await c.jogar("p1", { numero: 1, lance: { jogo: "damas", de: 23, para: 19 } }).catch(e => e);
    expect(erro).toBeInstanceOf(ErroDaArena);
    expect(erro.problema).toMatchObject({ status: 422, type: "/erros/lance-ilegal", lancesLegais: legais });
  });
});

describe("quando a resposta não é da Arena", () => {
  it("o erro sem JSON (uma página de erro de outro servidor) vira ErroDaArena com o status", async () => {
    const f = (async () => new Response("<h1>502 Bad Gateway</h1>", { status: 502, headers: { "content-type": "text/html" } })) as unknown as typeof fetch;
    const erro = await new ClienteArena(BASE, { fetch: f }).partidas().catch(e => e);
    expect(erro).toBeInstanceOf(ErroDaArena);
    expect(erro.problema.status).toBe(502);
  });
  it("sem rede, a rejeição continua TypeError, para o mensagemDoErro da aula 11", async () => {
    const f = (async () => { throw new TypeError("Failed to fetch"); }) as unknown as typeof fetch;
    const erro = await new ClienteArena(BASE, { fetch: f }).partidas().catch(e => e);
    expect(erro).toBeInstanceOf(TypeError);
    expect(erro).not.toBeInstanceOf(ErroDaArena);
  });
});
