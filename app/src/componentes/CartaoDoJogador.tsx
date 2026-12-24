// Aula 15: componentes e props. O cartão de um jogador do clube.
import type { ReactNode } from "react";
import type { Jogador } from "../../../contracts/api.ts";

export interface PropsDoCartao {
  jogador: Jogador;
  foto?: string;           // endereço da foto; sem foto, mostre as iniciais
  children?: ReactNode;    // o que a tela quiser pôr no pé do cartão: um botão, um recado, nada
}

/**
 * Um <article> com:
 *  - a foto (<img> com alt igual ao apelido) ou, sem foto, as iniciais do apelido em maiúsculas
 *    (até duas letras, num elemento com aria-hidden="true");
 *  - o apelido num <h2>;
 *  - a escola, se houver;
 *  - um item "damas: 1200" para cada jogo em jogador.elo, em ordem alfabética;
 *  - no fim, o children.
 */
export function CartaoDoJogador(props: PropsDoCartao): ReactNode {
  throw new Error("aula 15: escreva aqui");
}
