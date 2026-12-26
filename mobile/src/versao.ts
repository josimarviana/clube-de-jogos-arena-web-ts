// Aula 27: a versão instalada e a que o clube publicou. O servidor do site entrega /versoes.json (app/public/versoes.json).

export type SituacaoDaVersao = "em-dia" | "tem-nova" | "precisa-atualizar";

/**
 * publicado é o que veio do versoes.json: { atual: "0.8.0", minima: "0.7.0" }.
 *  - abaixo da mínima: "precisa-atualizar"; da mínima até antes da atual: "tem-nova"; o resto, "em-dia";
 *  - compare os números, e não as letras: 0.10.0 vem depois de 0.9.0;
 *  - se faltar alguma coisa ou a forma for outra, "em-dia": o app não se fecha por causa de um arquivo quebrado.
 */
export function situacaoDaVersao(instalada: string, publicado: unknown): SituacaoDaVersao {
  throw new Error("aula 27: escreva aqui");
}

/** Pede /versoes.json ao servidor de base (sem o /api/v1). Uma resposta que não é ok vira erro. */
export async function buscarVersoes(base: string, buscar: typeof fetch = fetch): Promise<unknown> {
  throw new Error("aula 27: escreva aqui");
}
