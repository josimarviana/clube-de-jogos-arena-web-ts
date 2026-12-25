// Aula 22: uma guarda que faz um pedido de cada vez, na ordem em que chegaram.
import type { Guarda } from "./guarda.ts";

/**
 * Embrulha uma Guarda. Cada getItem, setItem ou removeItem só começa quando o anterior termina,
 * e quem pediu recebe a resposta (ou o erro) do seu próprio pedido.
 * Um pedido que falha não segura os próximos.
 * Use uma só no app inteiro: const guarda = emOrdem(AsyncStorage), no AppDeVerdade.
 */
export function emOrdem(guarda: Guarda): Guarda {
  throw new Error("aula 22: escreva aqui");
}
