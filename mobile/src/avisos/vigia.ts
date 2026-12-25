// Aula 24: ouve todas as suas partidas em andamento, e não só a que está aberta na tela.
import type { Partida, ResumoDaPartida } from "../../../contracts/api.ts";
import type { Acompanhar } from "../conexao.ts";
import type { Avisador } from "./avisador.ts";

export const MAXIMO_DE_PARTIDAS = 5;       // cada uma é uma conexão aberta

export interface PecasDaVigia {
  apelido: string;
  buscar: (id: string) => Promise<Partida>;
  acompanhar: Acompanhar;                  // o da aula 23: fecha no bolso e volta de onde parou
  avisador: Avisador;
}

export class Vigia {
  constructor(pecas: PecasDaVigia) {
    throw new Error("aula 24: escreva aqui");
  }

  /**
   * A lista de partidas chegou. Ouve as que estão em andamento, são de dois e têm o seu apelido num assento,
   * no máximo MAXIMO_DE_PARTIDAS, na ordem da lista. Não abre duas vezes a mesma, e larga as que saíram da lista.
   *
   * De cada partida ouvida: um evento que o avisador já viu não custa nada. Para os outros, busque a partida e entregue
   * os eventos ao avisador, um por um. Uma busca de cada vez, e a mesma resposta serve para todos os eventos
   * até o ultimoEvento dela. Se a busca falhar, os eventos esperam, e a volta da conexão (aoLigar) tenta de novo.
   * Depois do "fim", largue a partida.
   */
  conferir(lista: ResumoDaPartida[]): void {
    throw new Error("aula 24: escreva aqui");
  }

  /** Larga todas. O que ainda estiver a caminho não avisa. */
  parar(): void {
    throw new Error("aula 24: escreva aqui");
  }
}
