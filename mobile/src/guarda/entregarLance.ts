// Aula 22: o lance tocado sem rede. Como a fila o entrega à Arena, e o que fazer quando a Arena já tem aquele número.
import type { EnvioDeLance } from "../../../contracts/arena.ts";
import type { Evento, LanceJogado } from "../../../contracts/api.ts";
import type { FilaDeEnvio } from "./filaDeEnvio.ts";

export interface LanceNaFila { partida: string; envio: EnvioDeLance }

export interface ArenaDosLances {
  jogar: (partida: string, envio: EnvioDeLance) => Promise<Evento>;
  lances: (partida: string) => Promise<LanceJogado[]>;      // GET /partidas/{id}/lances
}

/**
 * Devolve a função enviar da FilaDeEnvio. Ela chama arena.jogar e, se der errado:
 *  - um erro que não é ErroDaArena (aula 12) é falta de rede: deixe passar, e o lance fica na fila;
 *  - 401 e 500 em diante também ficam na fila: entrar de novo ou esperar resolve;
 *  - 409 (/erros/numero-ocupado, ou /erros/partida-encerrada, se o lance acabou a partida): peça arena.lances e procure o lance com o mesmo numero. Se for o mesmo lance,
 *    ele já tinha chegado e só a resposta se perdeu: está entregue. Compare só os campos que você enviou,
 *    menos o texto, porque a Arena completa o resto;
 *  - qualquer outra recusa: ErroDefinitivo com o title do problema.
 */
export function entregarLance(arena: ArenaDosLances): (item: LanceNaFila) => Promise<void> {
  throw new Error("aula 22: escreva aqui");
}

/**
 * Tenta enviar os pendentes agora e cada vez que o app volta para a frente (AppState, do react-native, em "active").
 * Devolve a função que para de escutar.
 */
export function enviarAoVoltar<T>(fila: FilaDeEnvio<T>): () => void {
  throw new Error("aula 22: escreva aqui");
}
