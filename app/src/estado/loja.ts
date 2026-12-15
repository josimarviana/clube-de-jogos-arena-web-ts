// Aula 14: o estado da aplicação. Uma loja só para a partida, o chat e o placar.
import type { Evento, Partida } from "../../../contracts/api.ts";

export interface LinhaDoChat { de: string; texto: string }   // de = apelido, ou "Arena" para avisos

export interface EstadoDaTela {
  partida: Partida;
  lances: string[];     // o texto de cada lance jogado, na ordem
  chat: LinhaDoChat[];
}

export interface Loja {
  estado(): EstadoDaTela;
  /** Aplica um evento. Evento com numero já aplicado é ignorado. Depois do fim, lance não entra mais. */
  aplicar(e: Evento): void;
  /** Avisa a cada mudança; devolve a função que cancela o aviso. */
  assinar(aoMudar: (e: EstadoDaTela) => void): () => void;
}

/**
 * Regras:
 *  - "lance": soma 1 em partida.numero e põe lance.lance.texto em lances;
 *  - "chat": põe { de: apelido do assento, texto } no chat;
 *  - "fim": guarda a situação em partida.situacao e põe { de: "Arena", texto: "Fim da partida." } no chat;
 *  - estado() devolve sempre um objeto novo quando algo mudou (o React compara por referência).
 */
export function criarLoja(inicial: Partida): Loja {
  throw new Error("aula 14: escreva aqui");
}
