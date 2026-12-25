// Aula 24: decide se um evento vira aviso. "É a sua vez" chega uma vez só, mesmo com a conexão caindo e o app fechando.
import type { Evento, Partida } from "../../../contracts/api.ts";
import type { Guarda } from "../guarda/guarda.ts";

export interface Aviso {
  id: string;          // "p1:7:sua-vez" ou "p1:fim"
  partida: string;
  titulo: string;      // "É a sua vez" ou "A partida acabou"
  corpo: string;       // "beto jogou 11-16." ou "Você venceu." / "Você perdeu." / "Empate."
}

export interface OpcoesDoAvisador {
  notificar: (a: Aviso) => void | Promise<void>;         // no app, o celular.ts; nos testes, um falso
  retirar?: (partida: string) => void | Promise<void>;   // tira da bandeja o aviso daquela partida
  guarda?: Guarda;                                       // aula 22: o que já foi avisado sobrevive ao app fechado
  apelido?: string;                                      // de quem são os avisos, no celular emprestado
}

/** O que o avisador precisa saber da partida. Com numero e situacao, ele reconhece um lance que já ficou para trás. */
export type PartidaAvisada = Pick<Partida, "id" | "jogo" | "assentos" | "meuAssento"> & Partial<Pick<Partida, "numero" | "situacao">>;

/** A chave na guarda. Com apelido, "arena:avisos:<apelido>". */
export const CHAVE_DOS_AVISOS = "arena:avisos";

export class Avisador {
  /** Abre o avisador lendo da guarda o que já foi avisado. Guarda estragada: começa sem nada visto. */
  static async abrir(opcoes: OpcoesDoAvisador): Promise<Avisador> {
    throw new Error("aula 24: escreva aqui");
  }

  /** Verdadeiro se o evento com esse número, naquela partida, já foi visto. */
  jaViu(partida: string, numero: number): boolean {
    throw new Error("aula 24: escreva aqui");
  }

  /**
   * A partida que está aberta na tela agora (ou null). Quem está olhando a partida não precisa de aviso,
   * e o aviso dela que estiver na bandeja sai.
   */
  olhando(partida: string | null): void {
    throw new Error("aula 24: escreva aqui");
  }

  /**
   * Recebe um evento de uma partida em que você joga (p.meuAssento definido), numa partida de dois.
   *  - "lance" de quem NÃO é você: aviso "É a sua vez", id `${partida}:${numero}:sua-vez`,
   *    corpo "<apelido do adversário> jogou <texto do lance>." (sem texto: "<apelido> jogou.");
   *  - "fim": aviso "A partida acabou", id `${partida}:fim`, corpo "Você venceu.", "Você perdeu." ou "Empate.";
   *  - seu próprio lance: nenhum aviso, e o que estiver na bandeja sai (você pode ter jogado no computador);
   *  - outros eventos, partidas de mais de dois e quem só assiste: nada.
   * Um lance que já teve resposta (p.numero é maior que o número do lance), ou de uma partida que já terminou,
   * conta como visto e não avisa.
   * Um evento com numero que não passa do último já visto naquela partida (a reconexão repete eventos) não avisa.
   * Quem está olhando a partida não recebe aviso, mas o evento conta como visto.
   * Guarde (com a guarda, se houver) o último numero visto por partida depois de avisar; se notificar falhar,
   * o evento não conta como visto e um repetido pode avisar depois. Se retirar falhar, siga em frente.
   * Um evento de cada vez, na ordem em que chegam.
   */
  async receber(p: PartidaAvisada, e: Evento): Promise<void> {
    throw new Error("aula 24: escreva aqui");
  }
}
