// Aula 13: tempo real com WebSocket. A partida chega ao vivo e a conexão volta sozinha.
import type { Evento } from "../../../contracts/api.ts";

export interface OpcoesAoVivo {
  WebSocket?: typeof WebSocket;   // os testes passam um falso
  esperaMs?: number;              // quanto esperar antes de reconectar (padrão 1000)
  depois?: number;                // o último evento que a página já tem (Partida.ultimoEvento); sem ele, a história toda
  esperaMaximaMs?: number;        // aula 23: com ela, a espera dobra a cada queda até este teto, com sorteio
  sortear?: () => number;         // aula 23: de 0 a 1 (padrão Math.random); os testes trocam por um número fixo
  aoLigar?: (ligada: boolean) => void;   // aula 23: true quando a conexão abre, false quando ela cai
}

/**
 * Abre um WebSocket em `${url}/ws/partidas/${partida}` (url é o endereço da Arena com ws:// ou wss://, como
 * "wss://arena.exemplo") e chama aoEvento com cada evento (JSON).
 * Com opcoes.depois, já abre com ?depois=N e só entrega o que vier depois do N.
 * Se a conexão cair sem você ter pedido, espere esperaMs e reconecte com ?depois=N, sendo N o numero
 * do último evento recebido, para não perder nem repetir nada. Ignore evento com numero já visto
 * e mensagem que não é JSON. Uma conexão por vez: o "error" vem junto do "close", e só um deles reconecta.
 * Aula 23, com opcoes.esperaMaximaMs: na primeira queda o teto da espera é esperaMs; em cada queda seguida ele dobra,
 * até esperaMaximaMs. Espere metade do teto mais a outra metade vezes sortear(). Quando a conexão abre, o teto volta
 * ao começo. Sem esperaMaximaMs, a espera é sempre esperaMs, como na aula 13.
 * Aula 23, com opcoes.aoLigar: conte cada vez que a conexão abre e cada vez que ela cai sozinha.
 * Devolve uma função que para de acompanhar (fecha e não reconecta mais).
 */
export function acompanhar(url: string, partida: string, aoEvento: (e: Evento) => void, opcoes: OpcoesAoVivo = {}): () => void {
  throw new Error("aula 13: escreva aqui");
}
