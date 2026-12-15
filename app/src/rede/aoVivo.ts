// Aula 13: tempo real com WebSocket. A partida chega ao vivo e a conexão volta sozinha.
import type { Evento } from "../../../contracts/api.ts";

export interface OpcoesAoVivo {
  WebSocket?: typeof WebSocket;   // os testes passam um falso
  esperaMs?: number;              // quanto esperar antes de reconectar (padrão 1000)
}

/**
 * Abre um WebSocket em `${url}/ws/partidas/${partida}` (url é o endereço da Arena com ws:// ou wss://, como
 * "wss://arena.exemplo") e chama aoEvento com cada evento (JSON).
 * Se a conexão cair sem você ter pedido, espere esperaMs e reconecte com ?depois=N, sendo N o numero
 * do último evento recebido, para não perder nem repetir nada. Ignore evento com numero já visto.
 * Devolve uma função que para de acompanhar (fecha e não reconecta mais).
 */
export function acompanhar(url: string, partida: string, aoEvento: (e: Evento) => void, opcoes: OpcoesAoVivo = {}): () => void {
  throw new Error("aula 13: escreva aqui");
}
