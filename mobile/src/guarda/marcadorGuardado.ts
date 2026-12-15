// Aula 22: o placar do truco guardado no celular.
import type { Guarda } from "./guarda.ts";
import type { Marcador, RegrasDoMarcador } from "../truco/marcador.ts";

export const CHAVE_DO_MARCADOR = "arena:marcador";

/**
 * Lê o marcador guardado em CHAVE_DO_MARCADOR. Guarde como JSON { "versao": 1, "marcador": {...} }.
 * Sem nada guardado, ou com algo que não confere (JSON quebrado, outra versão, pontos que não são dois inteiros
 * entre 0 e a meta), devolve novoMarcador(regras): um placar estragado nunca derruba o app.
 */
export async function carregarMarcador(guarda: Guarda, regras: Partial<RegrasDoMarcador> = {}): Promise<Marcador> {
  throw new Error("aula 22: escreva aqui");
}

export async function salvarMarcador(guarda: Guarda, m: Marcador): Promise<void> {
  throw new Error("aula 22: escreva aqui");
}
