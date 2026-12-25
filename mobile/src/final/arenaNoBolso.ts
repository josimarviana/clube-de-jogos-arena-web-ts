// Aula 23, pronto: uma Arena de mentira que atende por fetch e por WebSocket, com um botão que tira o sinal.
// A partida é a da aula 18 do site: você tem as brancas, e a Carla responde. Nada sai do celular.
import type { Evento, ResumoDaPartida } from "../../../contracts/api.ts";
import { ErroDaArena } from "../../../app/src/rede/cliente.ts";
import { criarPartidaDeMentira } from "../../../app/src/rede/partida-de-mentira.ts";

export interface Contas { pedidos: number; conexoes: number; sinal: boolean }

export function arenaNoBolso(demoraDaCarla = 4000) {
  const jogo = criarPartidaDeMentira(demoraDaCarla);
  const eventos: Evento[] = [];
  const ligados = new Set<SocketDeMentira>();
  const ouvintes = new Set<(c: Contas) => void>();
  let contas: Contas = { pedidos: 0, conexoes: 0, sinal: true };
  const contar = (mudou: Partial<Contas>) => { contas = { ...contas, ...mudou }; ouvintes.forEach(f => f(contas)); };

  jogo.acompanhar("treino", e => { eventos.push(e); ligados.forEach(s => s.receber(e)); });

  class SocketDeMentira {
    onopen: (() => void) | null = null;
    onmessage: ((m: { data: string }) => void) | null = null;
    onclose: (() => void) | null = null;
    #fechado = false;
    constructor(url: string) {
      contar({ conexoes: contas.conexoes + 1 });
      const depois = Number(/depois=(\d+)/.exec(url)?.[1] ?? 0);
      setTimeout(() => {
        if (this.#fechado) return;
        if (!contas.sinal) return this.cair();
        ligados.add(this);
        this.onopen?.();
        eventos.filter(e => e.numero > depois).forEach(e => this.receber(e));
      }, 200);
    }
    receber(e: Evento) { this.onmessage?.({ data: JSON.stringify(e) }); }
    cair() { this.close(); this.onclose?.(); }
    close() { this.#fechado = true; ligados.delete(this); }
  }

  async function responder(url: string, init: RequestInit): Promise<unknown> {
    if (url.endsWith("/sessoes")) return { token: "treino", expira: "2030-01-01T00:00:00Z" };
    if (url.endsWith("/lances")) {
      return init.method === "POST" ? jogo.cliente.jogar("treino", JSON.parse(String(init.body))) : eventos.filter(e => e.tipo === "lance").map(e => e.lance);
    }
    const partida = await jogo.cliente.partida("treino");
    return url.includes("/partidas/") ? partida : [partida satisfies ResumoDaPartida];
  }

  return {
    ouvir(f: (c: Contas) => void) { ouvintes.add(f); f(contas); return () => { ouvintes.delete(f); }; },
    mudarSinal() {
      contar({ sinal: !contas.sinal });
      if (!contas.sinal) [...ligados].forEach(s => s.cair());
    },
    opcoes: {
      WebSocket: SocketDeMentira as unknown as typeof WebSocket,
      fetch: (async (url: string, init: RequestInit = {}) => {
        contar({ pedidos: contas.pedidos + 1 });
        if (!contas.sinal) throw new TypeError("Network request failed");
        try {
          return Response.json(await responder(url, init));
        } catch (e) {
          if (e instanceof ErroDaArena) return Response.json(e.problema, { status: e.problema.status });
          throw e;
        }
      }) as unknown as typeof fetch,
    },
  };
}
