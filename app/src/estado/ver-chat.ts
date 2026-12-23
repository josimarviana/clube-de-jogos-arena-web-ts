// Aula 14: a mesma partida em duas telas, a do Bruno (cada parte com as suas variáveis) e a sua (uma loja só).
// Rode `npm run dev` e abra http://localhost:5173/chat.html
// A Arena é de mentira (nenhum pedido sai do navegador); o criarLoja é o seu.
import type { Evento, Partida } from "../../../contracts/api.ts";
import { criarLoja, type EstadoDaTela, type LinhaDoChat } from "./loja.ts";

const $ = <E extends HTMLElement = HTMLElement>(s: string) => document.querySelector<E>(s)!;
const EU = 1;                                       // a Carla, com as pretas
const TEXTOS = ["22-18", "11-15", "18x11", "8x15", "24-20", "4-8", "28-24", "8-11", "25-22", "12-16"];
const FALAS = ["Boa noite, Carla!", "Essa eu não vi.", "Preciso ir. Fica com o ponto!", "Revanche na sexta?"];

// A Arena de mentira: guarda a história, e o partida() responde como o GET /partidas/p1.
const eventos: Evento[] = [];
const partida = (): Partida => ({
  id: "p1", jogo: "damas", numero: jogados(), ultimoEvento: eventos.length,
  assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "carla" }], meuAssento: EU,
  situacao: eventos.find(e => e.tipo === "fim")?.situacao ?? { terminou: false, vencedores: [] },
  estado: { jogo: "damas", tabuleiro: [], vez: jogados() % 2 },
});
const jogados = () => eventos.filter(e => e.tipo === "lance").length;
const acabou = () => eventos.some(e => e.tipo === "fim");

let ouvintes: ((e: Evento) => void)[] = [];
function mandar(e: Omit<Evento, "partida" | "numero">) {
  const evento: Evento = { ...e, partida: "p1", numero: eventos.length + 1 };
  eventos.push(evento);
  ouvintes.forEach(f => f(evento));
}
/** Como o POST de um lance: a Arena é quem decide. */
function jogar(assento: number): string {
  if (acabou()) return "A Arena recusou: 409, a partida já acabou.";
  if (jogados() % 2 !== assento) return "A Arena recusou: 409, não é a vez de quem jogou.";
  const n = jogados(), texto = TEXTOS[n % TEXTOS.length]!;
  mandar({ tipo: "lance", lance: { numero: n + 1, assento, em: new Date().toISOString(),
    lance: { jogo: "damas", de: 22, para: 18, texto } } });
  return `Lance ${n + 1}: ${texto}.`;
}

// O texto do chat veio de outra pessoa: textContent, e nunca innerHTML (aula 8).
function escrever(caixa: HTMLElement, linha: LinhaDoChat) {
  const p = document.createElement("p");
  p.textContent = `${linha.de}: ${linha.texto}`;
  caixa.append(p);
  caixa.scrollTop = caixa.scrollHeight;
}

// A tela do Bruno: o tabuleiro e o chat, cada um com as suas variáveis e a sua escuta.
function telaDoBruno(p: Partida) {
  const caixa = $("#chat-bruno");
  caixa.replaceChildren();
  // o tabuleiro
  let numero = p.numero;
  const mostrar = () => {
    $("#situacao-bruno").textContent = numero % 2 === EU ? "Sua vez" : "Vez do adversário";
    $("#n-bruno").textContent = String(numero);
    $<HTMLButtonElement>("#jogar-bruno").disabled = numero % 2 !== EU;
  };
  mostrar();
  ouvintes.push(e => { if (e.tipo === "lance") { numero++; mostrar(); } });
  // o chat
  ouvintes.push(e => {
    if (e.tipo === "chat") escrever(caixa, { de: p.assentos[e.assento!]!.apelido, texto: e.texto! });
    if (e.tipo === "fim") escrever(caixa, { de: "Arena", texto: "Fim da partida." });
  });
}

// A sua tela: as duas partes desenham o mesmo estado.
function situacao({ partida: p }: EstadoDaTela): string {
  if (p.situacao.terminou) return p.situacao.vencedores.includes(EU) ? "Você venceu" : "Você não venceu";
  return p.numero % 2 === EU ? "Sua vez" : "Vez do adversário";
}
function suaTela(p: Partida) {
  const caixa = $("#chat-sua");
  caixa.replaceChildren();
  const loja = criarLoja(p);
  let escritas = 0;
  const desenhar = (tela: EstadoDaTela) => {
    const texto = situacao(tela);
    $("#situacao-sua").textContent = texto;
    $("#n-sua").textContent = String(tela.partida.numero);
    $<HTMLButtonElement>("#jogar-sua").disabled = texto !== "Sua vez";
    for (const linha of tela.chat.slice(escritas)) escrever(caixa, linha);   // só as linhas novas
    escritas = tela.chat.length;
  };
  desenhar(loja.estado());
  loja.assinar(desenhar);
  ouvintes.push(e => loja.aplicar(e));
}

function abrir() {
  ouvintes = [];
  telaDoBruno(partida());
  try {
    suaTela(partida());
    return "As duas telas estão abertas.";
  } catch (e) {
    return String(e).includes("aula 14") ? "Escreva o criarLoja em loja.ts." : String(e);
  }
}

const avisar = (texto: string) => { $("#aviso").textContent = texto; };
avisar(abrir());
let fala = 0;
$("#ana-joga").addEventListener("click", () => avisar(jogar(0)));
$("#ana-escreve").addEventListener("click", () => {
  mandar({ tipo: "chat", assento: 0, texto: FALAS[fala++ % FALAS.length]! });
  avisar("A Ana escreveu no chat.");
});
$("#ana-desiste").addEventListener("click", () => {
  if (acabou()) return avisar("A partida já tinha acabado.");
  mandar({ tipo: "fim", situacao: { terminou: true, vencedores: [EU], motivo: "abandono" } });
  avisar("A Ana desistiu.");
});
$("#de-novo").addEventListener("click", () => {
  for (const e of [...eventos]) ouvintes.forEach(f => f(e));
  avisar("A história inteira chegou de novo.");
});
$("#reabrir").addEventListener("click", () => avisar(abrir()));
$("#jogar-bruno").addEventListener("click", () => avisar(jogar(EU)));
$("#jogar-sua").addEventListener("click", () => avisar(jogar(EU)));
