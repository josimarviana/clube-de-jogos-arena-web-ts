// Aula 13: WebSocket. Eventos ao vivo, sem perder nem repetir nada quando a conexão cai.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { acompanhar, type OpcoesAoVivo } from "../../app/src/rede/aoVivo.ts";
import type { Evento } from "../../contracts/api.ts";

class SocketFalso {
  static abertos: SocketFalso[] = [];
  static readonly CONNECTING = 0; static readonly OPEN = 1; static readonly CLOSING = 2; static readonly CLOSED = 3;
  readyState = 0;
  onopen: ((e: Event) => void) | null = null;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onclose: ((e: CloseEvent) => void) | null = null;
  onerror: ((e: Event) => void) | null = null;
  private ouvintes = new Map<string, ((e: any) => void)[]>();
  fechadoPeloCliente = false;
  readonly url: string;
  constructor(url: string) { this.url = url; SocketFalso.abertos.push(this); }
  addEventListener(t: string, f: (e: any) => void) { this.ouvintes.set(t, [...(this.ouvintes.get(t) ?? []), f]); }
  removeEventListener(t: string, f: (e: any) => void) { this.ouvintes.set(t, (this.ouvintes.get(t) ?? []).filter(g => g !== f)); }
  send() {}
  close() { this.fechadoPeloCliente = true; this.cair(1000); }
  private emitir(t: string, e: any) {
    (this as any)["on" + t]?.(e);
    for (const f of this.ouvintes.get(t) ?? []) f(e);
  }
  abrir() { this.readyState = 1; this.emitir("open", new Event("open")); }
  mandar(ev: Partial<Evento>) { this.emitir("message", { data: JSON.stringify({ partida: "p1", ...ev }) }); }
  errar() { this.emitir("error", new Event("error")); }
  cair(codigo = 1006) {
    if (this.readyState === 3) return;
    this.readyState = 3;
    this.emitir("close", { code: codigo, wasClean: codigo === 1000 });
  }
}

const lance = (numero: number): Partial<Evento> => ({ tipo: "lance", numero, lance: { numero, assento: numero % 2, lance: { jogo: "damas", de: 22, para: 18 }, em: "" } });

beforeEach(() => { vi.useFakeTimers(); SocketFalso.abertos = []; });
afterEach(() => vi.useRealTimers());

function comecar(opcoes: OpcoesAoVivo = {}, partida = "p1") {
  const recebidos: Evento[] = [];
  const parar = acompanhar("ws://arena.teste", partida, e => recebidos.push(e),
    { WebSocket: SocketFalso as unknown as typeof WebSocket, esperaMs: 1000, ...opcoes });
  return { recebidos, parar };
}

describe("acompanhar uma partida", () => {
  it("abre o socket no endereço da partida", () => {
    comecar();
    expect(SocketFalso.abertos).toHaveLength(1);
    expect(SocketFalso.abertos[0]!.url).toBe("ws://arena.teste/ws/partidas/p1");
  });
  it("entrega cada evento já convertido de JSON", () => {
    const { recebidos } = comecar();
    const s = SocketFalso.abertos[0]!;
    s.abrir();
    s.mandar(lance(1));
    s.mandar(lance(2));
    expect(recebidos.map(e => e.numero)).toEqual([1, 2]);
    expect(recebidos[0]!.lance?.lance).toEqual({ jogo: "damas", de: 22, para: 18 });
  });
  it("quando a conexão cai, espera e volta pedindo só o que perdeu", async () => {
    const { recebidos } = comecar();
    const s = SocketFalso.abertos[0]!;
    s.abrir(); s.mandar(lance(1)); s.mandar(lance(2));
    s.cair();
    expect(SocketFalso.abertos).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(SocketFalso.abertos).toHaveLength(2);
    expect(SocketFalso.abertos[1]!.url).toBe("ws://arena.teste/ws/partidas/p1?depois=2");
    const s2 = SocketFalso.abertos[1]!;
    s2.abrir(); s2.mandar(lance(2)); s2.mandar(lance(3));
    expect(recebidos.map(e => e.numero)).toEqual([1, 2, 3]);
  });
  it("cai antes de qualquer evento: volta sem ?depois", async () => {
    comecar();
    SocketFalso.abertos[0]!.cair();
    await vi.advanceTimersByTimeAsync(1000);
    expect(SocketFalso.abertos[1]!.url).toBe("ws://arena.teste/ws/partidas/p1");
  });
  it("parar fecha o socket e não reconecta mais", async () => {
    const { parar } = comecar();
    SocketFalso.abertos[0]!.abrir();
    parar();
    expect(SocketFalso.abertos[0]!.fechadoPeloCliente).toBe(true);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(SocketFalso.abertos).toHaveLength(1);
  });
  it("parar durante a espera cancela a reconexão", async () => {
    const { parar } = comecar();
    SocketFalso.abertos[0]!.cair();
    parar();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(SocketFalso.abertos).toHaveLength(1);
  });
  it("mensagem que não é JSON é ignorada sem derrubar nada", () => {
    const { recebidos } = comecar();
    const s = SocketFalso.abertos[0]!;
    s.abrir();
    (s as any).onmessage?.({ data: "isto não é json" });
    s.mandar(lance(1));
    expect(recebidos).toHaveLength(1);
  });
  it("o id da partida vai codificado no endereço", () => {
    comecar({}, "p1?depois=99");
    expect(SocketFalso.abertos[0]!.url).toBe("ws://arena.teste/ws/partidas/p1%3Fdepois%3D99");
  });
});

describe("a página que já buscou a partida", () => {
  it("começa do evento que ela já tem, e não do primeiro", () => {
    const { recebidos } = comecar({ depois: 12 });
    const s = SocketFalso.abertos[0]!;
    expect(s.url).toBe("ws://arena.teste/ws/partidas/p1?depois=12");
    s.abrir(); s.mandar(lance(12)); s.mandar(lance(13));
    expect(recebidos.map(e => e.numero)).toEqual([13]);
  });
});

describe("a conexão que cai mais de uma vez", () => {
  it("com a Arena fora do ar, tenta uma vez por espera, e nunca antes dela", async () => {
    comecar();
    for (let tentativa = 1; tentativa <= 4; tentativa++) {
      expect(SocketFalso.abertos).toHaveLength(tentativa);
      SocketFalso.abertos[tentativa - 1]!.cair();
      await vi.advanceTimersByTimeAsync(999);
      expect(SocketFalso.abertos, "reconectou antes da espera").toHaveLength(tentativa);
      await vi.advanceTimersByTimeAsync(1);
    }
    expect(SocketFalso.abertos).toHaveLength(5);
  });
  it("o erro seguido da queda abre uma conexão nova, e não duas", async () => {
    comecar();
    SocketFalso.abertos[0]!.errar();
    SocketFalso.abertos[0]!.cair();
    await vi.advanceTimersByTimeAsync(1000);
    expect(SocketFalso.abertos).toHaveLength(2);
  });
  it("depois de reconectar, parar fecha a conexão nova", async () => {
    const { parar } = comecar();
    SocketFalso.abertos[0]!.cair();
    await vi.advanceTimersByTimeAsync(1000);
    SocketFalso.abertos[1]!.abrir();
    parar();
    expect(SocketFalso.abertos[1]!.fechadoPeloCliente).toBe(true);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(SocketFalso.abertos).toHaveLength(2);
  });
});
