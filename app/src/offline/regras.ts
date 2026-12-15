// Aula 9: jogar sem rede. As regras das damas do livro 1, agora em TypeScript, para o modo offline.
import type { EstadoDamas, LanceDamas } from "../../../contracts/arena.ts";

/**
 * Os lances legais de quem tem a vez, como o juiz da Arena os daria:
 * captura obrigatória, a de mais peças vence, dama anda longe, peça vira dama na última linha.
 * Numa captura, preencha captura: true e paradas com as casas onde a peça pousa no meio do caminho.
 * O campo texto não conta (os testes ignoram).
 */
export function lancesLegais(estado: EstadoDamas): LanceDamas[] {
  throw new Error("aula 9: escreva aqui");
}
