// Aula 21: o marcador de truco. As mesmas regras do juiz de truco da Arena (livro 3, aulas 26 a 28).

export type Dupla = 0 | 1;

export interface RegrasDoMarcador {
  pontosPorMao: number;          // quanto vale uma mão sem truco
  maoDe: number;                 // a mão de onze (ou de dez): quem chega aqui decide se joga
  valorMaoDe: number;            // quanto vale a mão de onze aceita
  escada: readonly number[];     // truco, seis, nove, doze
  meta: number;                  // quem chega aqui ganha
}

export const REGRAS_PADRAO: RegrasDoMarcador = { pontosPorMao: 1, maoDe: 11, valorMaoDe: 3, escada: [3, 6, 9, 12], meta: 12 };

export interface Marcador {
  regras: RegrasDoMarcador;
  pontos: readonly [number, number];   // [nós, eles]; nunca passa da meta
  valor: number;                       // quanto vale a mão agora
  pedido: number | null;               // um truco (ou seis...) esperando resposta
  quemPediu: Dupla | null;             // quem pediu por último nesta mão
  decideOnze: Dupla | null;            // na mão de onze, a dupla que decide se joga
  semTruco: boolean;                   // mão de onze ou de ferro: ninguém pede truco
  maoDeFerro: boolean;                 // as duas duplas na mão de onze
  maos: number;                        // quantas mãos já acabaram
  vencedor: Dupla | null;
}

export type EventoDoMarcador =
  | { tipo: "trucar"; dupla: Dupla }
  | { tipo: "aceitar"; dupla: Dupla }
  | { tipo: "correr"; dupla: Dupla }
  | { tipo: "ganhou"; dupla: Dupla }
  | { tipo: "empatou" };

/** Um marcador zerado, com as regras padrão trocadas pelo que vier em regras. */
export function novoMarcador(regras: Partial<RegrasDoMarcador> = {}): Marcador {
  throw new Error("aula 21: escreva aqui");
}

/** O que o botão de truco desta dupla pede agora (3, 6, 9 ou 12), ou null se ela não pode pedir. */
export function proximoPedido(m: Marcador, d: Dupla): number | null {
  throw new Error("aula 21: escreva aqui");
}

/**
 * O marcador depois do evento, sem mudar o de antes. Um evento que não cabe agora devolve o MESMO objeto.
 * As regras são as do juiz:
 *  - trucar: só sem mão de onze, sem pedido da própria dupla, e se a escada ainda tem degrau;
 *    pedir por cima de um pedido (o "seis" depois do "truco") aceita o pedido anterior;
 *  - aceitar e correr: só quem foi trucado; correr dá aos outros o valor que a mão já tinha;
 *  - na mão de onze, só a dupla que tem 11 joga: aceitar faz a mão valer valorMaoDe, correr dá pontosPorMao aos outros;
 *  - na mão de ferro (as duas com 11), ninguém truca e a mão vale pontosPorMao;
 *  - ganhou e empatou: só sem pedido esperando resposta e fora da decisão da mão de onze;
 *  - o placar para na meta, e depois do vencedor nada mais muda.
 */
export function marcar(m: Marcador, e: EventoDoMarcador): Marcador {
  throw new Error("aula 21: escreva aqui");
}

/** "Truco!", "Seis!", "Nove!", "Doze!" para o valor pedido. */
export function nomeDoPedido(valor: number): string {
  throw new Error("aula 21: escreva aqui");
}
