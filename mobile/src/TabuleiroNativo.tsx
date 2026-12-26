// Aula 20: o tabuleiro no celular. Cabe numa tela de 360 pontos. Aula 25: o leitor de tela lê a casa e a peça.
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
 * style com width e height iguais a largura / 8, arredondado para baixo.
 * Cada peça é um View com testID="peca-N" dentro da sua casa e accessibilityLabel "peça branca", "dama preta"...
 * Tocar numa peça de quem tem a vez e depois numa casa chama aoLance({ jogo: "damas", de, para }).
 * A última peça tocada é a que vale. Depois do lance, nenhuma fica escolhida. Casa ocupada não recebe lance.
 * Aula 25: cada casa escura tem accessibilityRole="button", accessibilityLabel "casa 22, peça branca" (ou
 * "casa 18, vazia", "casa 5, dama preta") e accessibilityState={{ selected: true }} na peça escolhida.
 * A dama tem dentro dela um View testID="coroa-N", com borda; a casa escolhida ganha uma borda. As duas bordas têm
 * contraste de 3 para 1 com o que está ao lado: os testes medem as cores.
 */
export function TabuleiroNativo(props: PropsDoTabuleiro): ReactNode {
  throw new Error("aula 20: escreva aqui");
}
