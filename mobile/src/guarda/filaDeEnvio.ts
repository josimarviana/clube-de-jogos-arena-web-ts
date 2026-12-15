// Aula 22: sincronização. O que foi feito sem rede espera numa fila guardada e vai quando a rede volta.
import type { Guarda } from "./guarda.ts";

/** Um erro que não adianta repetir (a Arena recusou o pedido): o item sai da fila. */
export class ErroDefinitivo extends Error {}

export class FilaDeEnvio<T> {
  /** Abre a fila guardada em chave (vazia se não houver nada). */
  static async abrir<T>(guarda: Guarda, chave: string, enviar: (item: T) => Promise<void>): Promise<FilaDeEnvio<T>> {
    throw new Error("aula 22: escreva aqui");
  }

  /** Os itens que ainda não foram, na ordem em que entraram. */
  get pendentes(): readonly T[] {
    throw new Error("aula 22: escreva aqui");
  }

  /** Põe no fim da fila e guarda antes de responder. */
  async adicionar(item: T): Promise<void> {
    throw new Error("aula 22: escreva aqui");
  }

  /**
   * Manda os pendentes em ordem, um de cada vez, guardando a fila depois de cada um.
   * Um erro comum (sem rede) para tudo e deixa o item e os seguintes para a próxima vez.
   * Um ErroDefinitivo descarta só aquele item e segue.
   * Duas chamadas ao mesmo tempo não mandam nada duas vezes: a segunda espera a primeira.
   */
  async enviarPendentes(): Promise<{ enviados: number; descartados: T[] }> {
    throw new Error("aula 22: escreva aqui");
  }
}
