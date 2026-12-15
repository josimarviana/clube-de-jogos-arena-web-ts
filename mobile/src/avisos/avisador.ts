// Aula 24: notificações. "É a sua vez" chega uma vez só, mesmo com a conexão caindo e o app fechando.
import type { Evento, Partida } from "../../../contracts/api.ts";
import type { Guarda } from "../guarda/guarda.ts";

export interface Aviso {
  id: string;          // "p1:7:sua-vez" ou "p1:fim"
  partida: string;
  titulo: string;      // "É a sua vez" ou "A partida acabou"
  corpo: string;       // "beto jogou 11-16." ou "Você venceu." / "Você perdeu." / "Empate."
}

export interface OpcoesDoAvisador {
  notificar: (a: Aviso) => void | Promise<void>;   // no app, o expo-notifications; nos testes, um falso
  guarda?: Guarda;                                 // aula 22: o que já foi avisado sobrevive ao app fechado
}

export const CHAVE_DOS_AVISOS = "arena:avisos";

export class Avisador {
  /** Abre o avisador lendo da guarda o que já foi avisado. */
  static async abrir(opcoes: OpcoesDoAvisador): Promise<Avisador> {
    throw new Error("aula 24: escreva aqui");
  }

  /** A partida que está aberta na tela agora (ou null). Quem está olhando a partida não precisa de aviso. */
  olhando(partida: string | null): void {
    throw new Error("aula 24: escreva aqui");
  }

  /**
   * Recebe um evento de uma partida em que você joga (p.meuAssento definido), numa partida de dois.
   *  - "lance" de quem NÃO é você: aviso "É a sua vez", id `${partida}:${numero}:sua-vez`,
   *    corpo "<apelido do adversário> jogou <texto do lance>." (sem texto: "<apelido> jogou.");
   *  - "fim": aviso "A partida acabou", id `${partida}:fim`, corpo "Você venceu.", "Você perdeu." ou "Empate.";
   *  - seu próprio lance, outros eventos, partidas de mais de dois e quem só assiste: nada.
   * Um evento com numero que não passa do último já visto naquela partida (a reconexão repete eventos) não avisa.
   * Quem está olhando a partida não recebe aviso, mas o evento conta como visto.
   * Guarde (com a guarda, se houver) o último numero visto por partida depois de avisar; se notificar falhar,
   * o evento não conta como visto e um repetido pode avisar depois.
   */
  async receber(p: Pick<Partida, "id" | "jogo" | "assentos" | "meuAssento">, e: Evento): Promise<void> {
    throw new Error("aula 24: escreva aqui");
  }
}
