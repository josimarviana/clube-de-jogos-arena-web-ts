// Aula 28: o torneio em texto. Funções puras: a página do site e a tela do celular usam as mesmas.
import type { Classificado, DetalheDoTorneio, EstadoDoTorneio, RodadaDoTorneio } from "../../../contracts/api.ts";

export interface LinhaDaRodada {
  texto: string;     // "Mesa 1: ana x beto, ana venceu", "Mesa 2: carla x davi, em jogo", "Folga: edu"
  minha: boolean;    // a pessoa que está olhando joga (ou folga) nesta linha
}

/** "Inscrições abertas", "Em andamento", "Encerrado" ou "Cancelado". */
export function rotuloDoEstado(estado: EstadoDoTorneio): string { throw new Error("aula 28: escreva aqui"); }

/** Pontos com vírgula e sem zeros à toa: 2 → "2", 1.5 → "1,5", 0.5 → "0,5". */
export function pontosEmTexto(pontos: number): string { throw new Error("aula 28: escreva aqui"); }

/** Pode se inscrever: inscrições abertas, antes do início e ainda fora da classificação. */
export function podeInscrever(t: DetalheDoTorneio, apelido: string, agora: Date): boolean { throw new Error("aula 28: escreva aqui"); }

/** A linha de quem está olhando, ou undefined. */
export function minhaLinha(t: DetalheDoTorneio, apelido: string): Classificado | undefined { throw new Error("aula 28: escreva aqui"); }

/**
 * As mesas da rodada, na ordem que vieram, e depois as folgas.
 * Os nomes vão na ordem dos assentos. Resultado: "em jogo", "empate" ou "<apelido> venceu"
 * (o vencedor é um número de assento em situacao.vencedores).
 */
export function linhasDaRodada(rodada: RodadaDoTorneio, apelido?: string): LinhaDaRodada[] { throw new Error("aula 28: escreva aqui"); }
