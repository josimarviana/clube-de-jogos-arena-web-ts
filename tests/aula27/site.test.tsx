// Aula 27: o Site, que liga o Clube da aula 17 à Arena de verdade. Aqui, com um fetch e um WebSocket falsos.
import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { Site } from "../../app/src/paginas/Site.tsx";
import type { Partida, ResumoDaPartida } from "../../contracts/api.ts";
import { fetchFalso, problema, type Pedido, type Resposta } from "../apoio/servidor-falso.ts";

const BASE = "https://clube.exemplo.test/api/v1";
const resumo = (id: string, jogo: ResumoDaPartida["jogo"], a: string, b: string, terminou = false): ResumoDaPartida =>
  ({ id, jogo, assentos: [{ numero: 0, apelido: a }, { numero: 1, apelido: b }], situacao: { terminou, vencedores: terminou ? [0] : [] } });
const LISTA = [
  resumo("p1", "damas", "ana", "carla"), resumo("p2", "damas", "bruno", "dani"), resumo("p3", "damas", "carla", "ana", true),
  resumo("p4", "xadrez", "ana", "bruno"), resumo("p5", "damas", "dani", "ana"),
];
const TABULEIRO = [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."];
const partida = (quem: string | null): Partida => ({
  ...LISTA[0]!, numero: 0, ultimoEvento: 0, estado: { jogo: "damas", tabuleiro: TABULEIRO, vez: 0 } as Partida["estado"],
  ...(quem === "ana" ? { meuAssento: 0 as const } : {}),
});

const sockets: { url: string; close: () => void }[] = [];
class SocketFalso { url: string; constructor(url: string) { this.url = url; sockets.push(this); } close() {} }

function abrir(caminho: string, extra?: (p: Pedido) => Resposta | undefined) {
  sockets.length = 0;
  const quem = (p: Pedido) => /^Bearer token-de-(\w+)$/.exec(p.cabecalhos.get("authorization") ?? "")?.[1] ?? null;
  const falso = fetchFalso(p => {
    const outra = extra?.(p);
    if (outra) return outra;
    const rota = p.metodo + " " + p.caminho.replace("/api/v1", "").replace(/\?.*/, "");
    if (rota === "POST /sessoes") {
      const { apelido, senha } = p.corpo as { apelido: string; senha: string };
      return senha === "senha-boa-123" ? { status: 200, corpo: { token: "token-de-" + apelido, expiraEm: "2026-12-26T23:00:00Z" } }
        : problema(401, "/erros/entrada-recusada", "Apelido ou senha não conferem");
    }
    if (rota === "GET /ranking") return { status: 200, corpo: [{ posicao: 1, apelido: "carla", elo: 1214, partidas: 3 }] };
    if (rota === "GET /partidas") return { status: 200, corpo: LISTA };
    if (rota === "GET /partidas/p1") return { status: 200, corpo: partida(quem(p)) };
    if (rota === "GET /jogadores/carla") return { status: 200, corpo: { apelido: "carla", papel: "jogador", elo: { damas: 1214 } } };
    return problema(404, "/erros/nao-achei", "Não achei");
  });
  vi.stubGlobal("fetch", falso.fetch);
  vi.stubGlobal("WebSocket", SocketFalso);
  render(<MemoryRouter initialEntries={[caminho]}><Site base={BASE} /></MemoryRouter>);
  return falso.pedidos;
}
async function entrar(apelido = "ana", senha = "senha-boa-123") {
  const conta = within(screen.getByRole("region", { name: "Sua conta" }));
  await userEvent.type(conta.getByLabelText("Apelido"), apelido);
  await userEvent.type(conta.getByLabelText("Senha"), senha);
  await userEvent.click(conta.getByRole("button", { name: "Entrar" }));
}
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("quem só visita", () => {
  test("vê o ranking da Arena sem entrar", async () => {
    const pedidos = abrir("/ranking");
    await screen.findByText(/1214/);
    expect(pedidos.map(p => p.caminho)).toContain("/api/v1/ranking?jogo=damas");
    expect(pedidos.every(p => p.cabecalhos.get("authorization") === null)).toBe(true);
  });
  test("vê o perfil de outra pessoa", async () => {
    abrir("/jogadores/carla");
    expect(await screen.findByRole("heading", { level: 2, name: "carla" })).toBeTruthy();
  });
  test("acompanha a partida pelo mesmo servidor, com a conexão cifrada quando o site é https", async () => {
    abrir("/partidas/p1");
    await waitFor(() => expect(sockets.length).toBeGreaterThan(0));
    expect(sockets[0]!.url).toMatch(/^wss:\/\/clube\.exemplo\.test\/ws\/partidas\/p1/);
  });
});

describe("quem entra", () => {
  test("vê só as suas partidas de damas em andamento", async () => {
    abrir("/");
    await entrar();
    const lista = await screen.findByRole("list", { name: "Suas partidas" });
    expect(within(lista).getAllByRole("link").map(a => [a.textContent, a.getAttribute("href")]))
      .toEqual([["Damas contra carla", "/partidas/p1"], ["Damas contra dani", "/partidas/p5"]]);
    expect(screen.getByText("Você entrou como ana.")).toBeTruthy();
  });
  test("com a partida aberta, ela é pedida de novo, agora com o seu lugar na mesa", async () => {
    const pedidos = abrir("/partidas/p1");
    await screen.findByText("Vez de ana");
    await entrar();
    expect(await screen.findByText("Sua vez")).toBeTruthy();
    expect(pedidos.filter(p => p.caminho.endsWith("/partidas/p1")).at(-1)!.cabecalhos.get("authorization")).toBe("Bearer token-de-ana");
  });
  test("com a senha errada, lê o motivo e pode tentar de novo", async () => {
    abrir("/");
    await entrar("ana", "errada-errada");
    expect((await screen.findByRole("alert")).textContent).toBe("Apelido ou senha não conferem");
    expect(screen.queryByText(/Você entrou/)).toBeNull();
    await userEvent.clear(screen.getByLabelText("Senha"));
    await userEvent.type(screen.getByLabelText("Senha"), "senha-boa-123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Você entrou como ana.")).toBeTruthy();
  });
  test("ao sair, volta a ser visita", async () => {
    const pedidos = abrir("/partidas/p1");
    await entrar();
    await screen.findByText("Sua vez");
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));
    expect(await screen.findByText("Vez de ana")).toBeTruthy();
    expect(pedidos.at(-1)!.cabecalhos.get("authorization")).toBeNull();
  });
  test("quando a Arena diz que o token venceu, o site pede a entrada de novo", async () => {
    let venceu = false;
    abrir("/ranking", p => venceu && p.cabecalhos.get("authorization") ? problema(401, "/erros/sem-token", "Entre de novo") : undefined);
    await entrar();
    await screen.findByText("Você entrou como ana.");
    venceu = true;
    await userEvent.click(screen.getByRole("button", { name: "Xadrez" }));
    expect(await screen.findByRole("button", { name: "Entrar" })).toBeTruthy();
  });
});
