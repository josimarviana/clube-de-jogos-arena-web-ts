// Aula 13: a mesma partida em duas telas, a do Bruno (reconecta na hora e pede tudo de novo) e a sua.
// Rode `npm run dev` e abra http://localhost:5173/ao-vivo.html
// A Arena é de mentira (nenhum pedido sai do navegador); o acompanhar é o seu.
import type { Evento } from "../../../contracts/api.ts";
import { acompanhar } from "./aoVivo.ts";

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
type Tela = "bruno" | "sua";

// A Arena de mentira: guarda os eventos, manda os que faltam (?depois=N) e depois cada evento novo.
const eventos: Evento[] = [];
const ligados = new Set<SocketDeMentira>();
let noAr = true;

class SocketDeMentira {
  readyState = 0;
  onopen: ((e: Event) => void) | null = null;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: Event) => void) | null = null;
  onclose: ((e: CloseEvent) => void) | null = null;
  constructor(url: string, tela: Tela) {
    const u = new URL(url), depois = Number(u.searchParams.get("depois") ?? 0);
    const caixa = $("#con-" + tela), n = $("#n-" + tela);
    n.textContent = String(Number(n.textContent) + 1);
    caixa.textContent = `${u.pathname}${u.search}${noAr ? "" : "  recusada"}\n` + caixa.textContent!.slice(0, 2000);
    setTimeout(() => {
      if (this.readyState !== 0) return;
      if (!noAr) { this.onerror?.(new Event("error")); return this.cair(); }
      this.readyState = 1;
      ligados.add(this);
      this.onopen?.(new Event("open"));
      for (const e of eventos.slice(depois)) this.receber(e);
    }, 200);
  }
  receber(e: Evento) { this.onmessage?.(new MessageEvent("message", { data: JSON.stringify(e) })); }
  cair(codigo = 1006) {
    if (this.readyState === 3) return;
    this.readyState = 3;
    ligados.delete(this);
    this.onclose?.(new CloseEvent("close", { code: codigo, wasClean: codigo === 1000 }));
  }
  close() { this.cair(1000); }
}

const socketDa = (tela: Tela) =>
  class extends SocketDeMentira { constructor(url: string) { super(url, tela); } } as unknown as typeof WebSocket;

const mostrar = (tela: Tela) => (e: Evento) => {
  if (e.tipo === "lance") $("#lances-" + tela).textContent += ` ${e.numero}`;
};

// A tela do Bruno: na queda, conecta de novo na hora, e a Arena manda a partida desde o começo.
const SocketDoBruno = socketDa("bruno");
(function conectar() {
  const s = new SocketDoBruno("ws://arena.teste/ws/partidas/p1");
  s.onmessage = m => mostrar("bruno")(JSON.parse(m.data));
  s.onclose = conectar;
})();

// A sua tela. Ao abrir de novo, ela já tem os lances até o último e pede só o que vier depois.
let parar: (() => void) | null = null;
let visto = 0;
function abrir() {
  if (parar) return;
  try {
    parar = acompanhar("ws://arena.teste", "p1", e => { visto = e.numero; mostrar("sua")(e); },
      { WebSocket: socketDa("sua"), ...(visto > 0 ? { depois: visto } : {}) });
    $("#aviso").textContent = "As duas telas estão acompanhando.";
  } catch (e) {
    $("#aviso").textContent = String(e).includes("aula 13") ? "Escreva o acompanhar em aoVivo.ts." : String(e);
  }
}
abrir();

$("#jogar").addEventListener("click", () => {
  const numero = eventos.length + 1;
  const evento: Evento = { tipo: "lance", partida: "p1", numero,
    lance: { numero, assento: (numero - 1) % 2, lance: { jogo: "damas", de: 22, para: 18 }, em: new Date().toISOString() } };
  eventos.push(evento);
  for (const s of ligados) s.receber(evento);
  $("#aviso").textContent = `Lance ${numero} jogado.`;
});
const derrubar = () => { for (const s of [...ligados]) s.cair(); };
$("#cair").addEventListener("click", () => { derrubar(); $("#aviso").textContent = "A conexão das duas telas caiu."; });
$("#arena").addEventListener("click", ev => {
  noAr = !noAr;
  if (!noAr) derrubar();
  const b = ev.currentTarget as HTMLButtonElement;
  b.setAttribute("aria-pressed", String(!noAr));
  $("#aviso").textContent = noAr ? "A Arena voltou." : "A Arena está fora do ar. Os lances continuam sendo guardados.";
});
$("#parar").addEventListener("click", () => { parar?.(); parar = null; $("#aviso").textContent = "A sua tela parou de acompanhar."; });
$("#abrir").addEventListener("click", abrir);
