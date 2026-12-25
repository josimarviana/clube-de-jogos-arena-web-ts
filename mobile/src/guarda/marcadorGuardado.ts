// Aula 22: o placar do truco guardado no celular.
import type { Guarda } from "./guarda.ts";
import type { Marcador, RegrasDoMarcador } from "../truco/marcador.ts";

export const CHAVE_DO_MARCADOR = "arena:marcador";
export const LIMITE_DE_PASSOS = 200;   // o Android aceita uns 2 MB por chave, e a pilha agora não acaba com a tela

/**
 * Lê os passos guardados em CHAVE_DO_MARCADOR, no formato JSON { "versao": 1, "passos": [marcador, marcador...] }.
 * Sem nada guardado, ou com algo que não confere (JSON quebrado, outra versão, lista vazia, um passo com pontos que
 * não são dois inteiros entre 0 e a meta), devolve [novoMarcador(regras)]: um placar estragado nunca derruba o app.
 * Se a guarda falhar ao ler, deixe o erro passar: a tela precisa saber que não leu.
 */
export async function carregarPassos(guarda: Guarda, regras: Partial<RegrasDoMarcador> = {}): Promise<Marcador[]> {
  throw new Error("aula 22: escreva aqui");
}

/** Guarda os últimos LIMITE_DE_PASSOS passos. */
export async function salvarPassos(guarda: Guarda, passos: readonly Marcador[]): Promise<void> {
  throw new Error("aula 22: escreva aqui");
}
