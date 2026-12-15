// Aula 6: funções, genéricos e módulos. A mesma lista serve a damas, xadrez e baralho.
import type { Jogo } from "../../contracts/arena.ts";

/** Separa os itens por jogo. Todo jogo aparece na resposta, mesmo sem itens. */
export function agruparPorJogo<T extends { jogo: Jogo }>(itens: readonly T[]): Record<Jogo, T[]> {
  throw new Error("aula 6: escreva aqui");
}

/** A página pedida (a primeira é a 0), com tamanho itens. Página além do fim vem vazia. */
export function paginar<T>(itens: readonly T[], pagina: number, tamanho: number): T[] {
  throw new Error("aula 6: escreva aqui");
}

/** O primeiro item que passa no teste, ou undefined. */
export function primeiro<T>(itens: readonly T[], teste: (item: T) => boolean): T | undefined {
  throw new Error("aula 6: escreva aqui");
}
