// Aula 5: o contrato dos jogos em TypeScript. Os tipos oficiais estão em contracts/arena.ts;
// aqui você escreve as suas conferências, que os testes comparam com as oficiais.
import type { Carta, Lance } from "../../contracts/arena.ts";

/** O que chega da rede é unknown: confira se é um lance do contrato. */
export function ehLance(x: unknown): x is Lance {
  throw new Error("aula 5: escreva aqui");
}

/** Confira se é uma carta: { valor: 1 a 13, naipe } ou { coringa: true }. */
export function ehCarta(x: unknown): x is Carta {
  throw new Error("aula 5: escreva aqui");
}

/** O texto curto do lance: "22-18", "27x18x9", "e7e8=D", "jogar 7 de copas". Use never no default. */
export function descrever(l: Lance): string {
  throw new Error("aula 5: escreva aqui");
}
