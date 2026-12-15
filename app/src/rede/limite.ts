// Aula 11: assíncrono de verdade. Promise, async/await, tempo-limite e erro de rede virando mensagem.

/** Erro de tempo esgotado: a mensagem é "A Arena demorou demais para responder." */
export class TempoEsgotado extends Error {}

/**
 * Chama tarefa com um AbortSignal e desiste depois de ms milissegundos:
 * aborta o sinal e rejeita com TempoEsgotado. Se a tarefa terminar antes, limpe o temporizador.
 */
export function comLimite<T>(tarefa: (sinal: AbortSignal) => Promise<T>, ms: number): Promise<T> {
  throw new Error("aula 11: escreva aqui");
}

/**
 * Uma frase para a tela, nunca um "TypeError: Failed to fetch":
 *  - TempoEsgotado: a mensagem dele;
 *  - TypeError (o fetch sem rede): "Sem conexão com a Arena. Confira a internet e tente de novo.";
 *  - qualquer outra coisa: "Algo deu errado. Tente de novo."
 */
export function mensagemDoErro(e: unknown): string {
  throw new Error("aula 11: escreva aqui");
}
