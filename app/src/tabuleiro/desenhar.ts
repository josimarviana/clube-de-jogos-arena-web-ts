// Aula 8: o tabuleiro em SVG. As 32 casas escuras têm data-casa="1".."32", na numeração do livro 1:
// casa = linha * 4 + (coluna / 2, sem resto) + 1, com a linha 0 do lado das pretas.
import type { EstadoDamas, LanceDamas } from "../../../contracts/arena.ts";

/**
 * Desenha o tabuleiro dentro do svg (apague o que houver antes) e escute os cliques:
 * clicar numa peça e depois numa casa vazia chama aoLance com { jogo: "damas", de, para }.
 * Cada casa escura é um <rect data-casa="N">; cada peça é um <circle data-peca="b|p|B|P" data-casa="N">.
 * A peça escolhida ganha data-escolhida (e aria-pressed="true", se você a fez botão).
 * Teclado (aula 3): o svg é role="group" com aria-label "Tabuleiro" (se ainda não tiver nome).
 * As peças de quem tem a vez e as casas escuras vazias têm tabindex="0", role="button" e aria-label
 * ("peça branca na casa 22", "dama preta na casa 5", "casa 18, vazia"); Enter ou espaço valem um clique.
 */
export function desenharTabuleiro(svg: SVGSVGElement, estado: EstadoDamas, aoLance: (l: LanceDamas) => void): void {
  throw new Error("aula 8: escreva aqui");
}

/** A casa (1 a 32) de uma linha e coluna, ou null se a casa for clara. */
export function casaDe(linha: number, coluna: number): number | null {
  throw new Error("aula 8: escreva aqui");
}
