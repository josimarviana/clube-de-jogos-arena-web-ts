// Aula 20: o tabuleiro no celular. Cabe numa tela de 360 pontos.
import type { ReactNode } from "react";
import type { EstadoDamas, LanceDamas } from "../../contracts/arena.ts";

export interface PropsDoTabuleiro {
  estado: EstadoDamas;
  largura: number;                 // a largura disponível; o tabuleiro não passa dela
  aoLance: (l: LanceDamas) => void;
}

/**
 * Um View com accessibilityLabel="Tabuleiro" e 64 casas em 8 linhas.
 * Cada casa escura é um Pressable com testID="casa-N" (N de 1 a 32, como no livro 1) e
 * style com width e height iguais a largura / 8, sem resto.
 * Cada peça é um View com testID="peca-N" dentro da sua casa e accessibilityLabel "peça branca", "dama preta"...
 * Tocar numa peça de quem tem a vez e depois numa casa chama aoLance({ jogo: "damas", de, para }).
 */
export function TabuleiroNativo(props: PropsDoTabuleiro): ReactNode {
  throw new Error("aula 20: escreva aqui");
}
