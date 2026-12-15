// Aula 16: estado, efeitos e listas. O ranking do mês sem piscar.
import type { ReactNode } from "react";
import type { Jogo } from "../../../contracts/arena.ts";
import type { LinhaDoRanking } from "../../../contracts/api.ts";

export interface PropsDoRanking {
  jogo: Jogo;
  carregar: (jogo: Jogo, sinal: AbortSignal) => Promise<LinhaDoRanking[]>;
}

/**
 * Uma <ol> com "apelido (elo)" em cada <li>, com key estável.
 * Ao trocar de jogo, mantenha a lista antiga na tela até a nova chegar (nada de piscar para vazio)
 * e marque a lista com aria-busy="true" enquanto carrega.
 * Limpe o efeito: a resposta de um jogo antigo que chegar atrasada não pode aparecer.
 * Se carregar falhar, mostre um role="alert" com "Não deu para carregar o ranking."
 */
export function Ranking(props: PropsDoRanking): ReactNode {
  throw new Error("aula 16: escreva aqui");
}
