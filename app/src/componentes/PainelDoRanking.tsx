// Aula 16: o jogo escolhido é estado do painel; o ranking recebe o jogo pronto.
import type { ReactNode } from "react";
import type { PropsDoRanking } from "./Ranking.tsx";

export type PropsDoPainel = Pick<PropsDoRanking, "carregar" | "aCada">;

/**
 * Um role="group" chamado "Jogo", com os botões "Damas", "Xadrez" e "Baralho", e o Ranking do jogo escolhido.
 * Começa em damas. O botão do jogo escolhido tem aria-pressed="true"; os outros, "false".
 */
export function PainelDoRanking(props: PropsDoPainel): ReactNode {
  throw new Error("aula 16: escreva aqui");
}
