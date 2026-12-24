// Aula 12: a primeira tela de verdade. Entrar, ver as partidas, e os erros da Arena virando avisos.
// Rode `npm run dev` e abra http://localhost:5173/entrar.html
// A Arena é de mentira (nenhum pedido sai do navegador); o ClienteArena é o seu, e o comLimite e o mensagemDoErro são os da aula 11.
import { ClienteArena, ErroDaArena } from "./cliente.ts";
import { comLimite, mensagemDoErro } from "./limite.ts";

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const form = $<HTMLFormElement>("#entrar"), secao = $("#partidas"), lista = $("#lista"), aviso = $("#aviso"), log = $("#pedidos");

// A Arena de mentira: o mesmo formato de resposta da de verdade, com problem+json nos erros.
let tokenValido: string | null = null;
const partidasDaArena = [
  { id: "p1", jogo: "damas", assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "bruno" }], situacao: { terminou: false, vencedores: [] } },
  { id: "p2", jogo: "xadrez", assentos: [{ numero: 0, apelido: "carla" }, { numero: 1, apelido: "ana" }], situacao: { terminou: true, vencedores: [0] } },
];
const responder = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { "content-type": status >= 400 ? "application/problem+json" : "application/json" } });
const problema = (status: number, type: string, title: string) => responder(status, { type, title, status });

async function arenaDeMentira(entrada: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  await new Promise(ok => setTimeout(ok, 300));
  const url = new URL(String(entrada)), caminho = url.pathname.replace("/api/v1", "") + url.search;
  const metodo = init.method ?? "GET", auth = new Headers(init.headers).get("authorization");
  const r = rotear(metodo, caminho, auth, init.body);
  log.textContent += `${metodo} ${caminho}  ${auth ? "com token" : "sem token"}  -> ${r.status}\n`;
  return r;
}
function rotear(metodo: string, caminho: string, auth: string | null, corpo: BodyInit | null | undefined): Response {
  if (metodo === "POST" && caminho === "/sessoes") {
    const { apelido, senha } = JSON.parse(String(corpo));
    if (apelido !== "ana" || senha !== "senha-boa-123") return problema(401, "/erros/entrada-recusada", "Apelido ou senha não conferem.");
    tokenValido = "tok-" + Math.random().toString(36).slice(2);
    return responder(200, { token: tokenValido, expira: "2026-12-31T23:59:59Z" });
  }
  if (!tokenValido || auth !== "Bearer " + tokenValido) return problema(401, "/erros/sem-sessao", "Sua sessão terminou. Entre de novo.");
  if (caminho === "/jogadores/ana") return responder(200, { apelido: "ana", papel: "jogador", elo: { damas: 1210 } });
  if (caminho.startsWith("/partidas?")) return responder(200, partidasDaArena);
  return problema(404, "/erros/nao-encontrado", "Essa partida não existe.");
}

/** A frase da tela: o title do problema da Arena, ou a frase da aula 11 para o resto. */
function frase(e: unknown): string {
  if (String(e).includes("aula 1")) return "Escreva o ClienteArena em cliente.ts (e o limite.ts da aula 11).";
  return e instanceof ErroDaArena ? e.problema.title : mensagemDoErro(e);
}

let cliente: ClienteArena | null = null;
try {
  cliente = new ClienteArena("http://arena.teste/api/v1", { fetch: arenaDeMentira, aoSairDaSessao: mostrarEntrada });
} catch (e) {
  aviso.textContent = frase(e);
}

function mostrarEntrada() {
  secao.hidden = true;
  form.hidden = false;
  aviso.textContent = "Sua sessão terminou. Entre de novo.";
  form.querySelector<HTMLInputElement>("[name=senha]")!.focus();
}

async function comAviso(texto: string, tarefa: () => Promise<void>) {
  document.querySelectorAll("button").forEach(b => (b.disabled = true));
  aviso.textContent = texto;
  try {
    await comLimite(() => tarefa(), 5000);
  } catch (e) {
    aviso.textContent = frase(e);
  } finally {
    document.querySelectorAll("button").forEach(b => (b.disabled = false));
  }
}

form.addEventListener("submit", ev => {
  ev.preventDefault();
  if (!cliente) return;
  const dados = new FormData(form);
  comAviso("Entrando...", async () => {
    await cliente!.entrar(String(dados.get("apelido")), String(dados.get("senha")));
    form.reset();
    const [eu, partidas] = await Promise.all([cliente!.eu(), cliente!.partidas(0)]);
    $("#titulo").textContent = `Partidas de ${eu.apelido}`;
    lista.replaceChildren(...partidas.map(p => {
      const li = document.createElement("li");
      li.textContent = `${p.jogo}: ${p.assentos.map(a => a.apelido).join(" × ")}${p.situacao.terminou ? " (terminou)" : ""}`;
      return li;
    }));
    form.hidden = true;
    secao.hidden = false;
    aviso.textContent = `Você entrou. ${partidas.length} partidas.`;
  });
});
$("#inexistente").addEventListener("click", () => comAviso("Abrindo...", async () => { await cliente!.partida("zz"); }));
$("#expira").addEventListener("click", () => { tokenValido = null; comAviso("Pedindo as partidas...", async () => { await cliente!.partidas(0); }); });
$("#sair").addEventListener("click", () => { cliente!.sair(); secao.hidden = true; form.hidden = false; aviso.textContent = "Você saiu."; });
