// Aula 16: estado, efeitos e limpeza. O ranking que se atualiza sozinho, sem piscar.
import type { ReactNode } from "react";
import type { Jogo } from "../../../contracts/arena.ts";
import type { LinhaDoRanking } from "../../../contracts/api.ts";

export interface PropsDoRanking {
  jogo: Jogo;
  carregar: (jogo: Jogo, sinal: AbortSignal) => Promise<LinhaDoRanking[]>;
  aCada?: number;   // de quantos em quantos milissegundos pedir de novo; sem ele, pede uma vez
}

/**
 * Uma <ol> com "apelido (elo)" em cada <li>, com key estável.
 * Antes da primeira resposta, um <p> com "Carregando o ranking…"; lista vazia, "Ninguém no ranking ainda."
 * Ao trocar de jogo, mantenha a lista antiga na tela até a nova chegar (nada de piscar para vazio)
 * e marque a lista com aria-busy="true" enquanto carrega.
 * Limpe o efeito: a resposta de um jogo antigo que chegar atrasada não pode aparecer.
 * Uma carregar nova, com o mesmo jogo, não é motivo para pedir de novo.
 * Com aCada, conte o tempo depois de cada resposta, para nunca haver dois pedidos no ar.
 * Se carregar falhar, mostre um role="alert" com "Não deu para carregar o ranking." A lista
 * continua se for do mesmo jogo, e sai se for de outro. O aviso some quando um pedido der certo.
 */
export function Ranking(props: PropsDoRanking): ReactNode {
  throw new Error("aula 16: escreva aqui");
}
