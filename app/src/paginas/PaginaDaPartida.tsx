// Aula 18: testes de interface e o projeto integrador. A página da partida, juntando as aulas 8 a 14.
import type { ReactNode } from "react";
import type { Evento } from "../../../contracts/api.ts";
import type { ClienteArena } from "../rede/cliente.ts";

export interface PropsDaPagina {
  id: string;
  cliente: Pick<ClienteArena, "partida" | "jogar">;
  acompanhar: (partida: string, aoEvento: (e: Evento) => void) => () => void;
}

/**
 * Carrega a partida com cliente.partida(id) e desenha:
 *  - o tabuleiro da aula 8 num <svg aria-label="Tabuleiro">;
 *  - a lista de lances num <ol aria-label="Lances">, um <li> por lance (o texto do lance);
 *  - um role="status" com "Sua vez", "Vez do adversário" ou, no fim, "Você venceu", "Você perdeu" ou "Empate".
 * Ao clicar um lance no tabuleiro, mande cliente.jogar(id, { numero, lance }) com o numero do lance novo: partida.numero + 1.
 * Acompanhe os eventos com acompanhar(id, ...) e, a cada evento de lance, peça a partida de novo para
 * atualizar o tabuleiro. Pare de acompanhar ao sair da página.
 */
export function PaginaDaPartida(props: PropsDaPagina): ReactNode {
  throw new Error("aula 18: escreva aqui");
}
