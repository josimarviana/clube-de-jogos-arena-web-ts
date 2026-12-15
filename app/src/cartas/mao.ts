// Aula 10: a mão de cartas com arrastar e soltar (HTML5 drag and drop).
import type { Carta, EstadoBaralho, JogadaBaralho } from "../../../contracts/arena.ts";

/**
 * Desenha dentro de raiz (apague o que houver antes):
 *  - a mão do jogador: um elemento draggable="true" com data-carta="7-copas" (coringa: data-carta="coringa") por carta;
 *  - a mão de cada outro assento: elementos data-verso com a quantidade de cartas, sem mostrar quais são;
 *  - a mesa: um elemento data-mesa (o destino do arraste).
 * Soltar uma carta na mesa chama aoJogar({ jogo: "baralho", tipo: "jogar", cartas: [carta] }) e tira a carta da mão.
 * Soltar fora da mesa não joga nada e a carta continua na mão.
 * Use dataTransfer.setData("text/plain", ...) no dragstart e getData no drop.
 */
export function desenharMao(raiz: HTMLElement, estado: EstadoBaralho, aoJogar: (j: JogadaBaralho) => void): void {
  throw new Error("aula 10: escreva aqui");
}

/** "7-copas", "1-espadas", "coringa". */
export function nomeDaCarta(c: Carta): string {
  throw new Error("aula 10: escreva aqui");
}
