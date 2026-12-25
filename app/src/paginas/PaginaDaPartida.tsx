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
 * Pede a partida com cliente.partida(id) e, quando ela chega, acompanha os eventos com acompanhar(id, ...). Desenha:
 *  - um role="status" com a situação: "Carregando a partida…", "Sua vez" ou "Vez do adversário" e, no fim,
 *    "Você venceu", "Você perdeu" ou "Empate". Para quem só assiste (sem meuAssento): "Vez de ana" e "ana venceu".
 *    Durante a partida, ele conta o último lance: "Sua vez. beto jogou 11-16." ou "Vez do adversário. Você jogou 24-19."
 *    O elemento é o mesmo do começo ao fim: só o texto muda;
 *  - o tabuleiro da aula 8 num <svg aria-label="Tabuleiro">, redesenhado só quando a posição muda.
 *    Se o foco estava nele, volta para a mesma casa ou, se ela não puder receber o foco, para o próprio svg;
 *  - a lista de lances num <ol aria-label="Lances">, um <li> por lance (o texto do lance), sem repetir.
 * O lance: ache em lancesLegais (aula 9) o que tem o mesmo de e o mesmo para, e mande-o inteiro, com as paradas:
 * cliente.jogar(id, { numero: partida.numero + 1, lance }). Fora da vez, no fim, ou com outro lance a caminho, não mande nada.
 * Num role="alert": "As regras não deixam ir da casa 24 para a 14." (não está nos legais), o title do problema
 * (a Arena recusou) ou a frase do mensagemDoErro. O aviso some no lance seguinte. Se a partida não vier, um botão "Tentar de novo".
 * Os eventos: o acompanhar conta a história toda e, depois, cada evento novo. Peça a partida de novo só quando chega
 * um lance ou o fim com numero maior que o ultimoEvento que você já tem. Só vale a resposta do último pedido.
 * Pare de acompanhar ao sair da página ou ao trocar de id.
 * Não ponha um <main> nem um <h1> aqui: a página que a usa já tem os dois.
 */
export function PaginaDaPartida(props: PropsDaPagina): ReactNode {
  throw new Error("aula 18: escreva aqui");
}
