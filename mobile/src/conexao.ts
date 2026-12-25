// Aula 23: jogar na Arena pelo celular, com o MESMO cliente das aulas 12 e 13 do app web.
import type { Evento } from "../../contracts/api.ts";
import type { ClienteArena, OpcoesDoCliente } from "../../app/src/rede/cliente.ts";
import type { OpcoesAoVivo } from "../../app/src/rede/aoVivo.ts";

export type Acompanhar = (partida: string, aoEvento: (e: Evento) => void, aoLigar?: (ligada: boolean) => void) => () => void;
export interface Conexao { cliente: ClienteArena; acompanhar: Acompanhar }

/**
 * Liga o app à Arena em base (como "https://arena.exemplo/api/v1"):
 *  - cliente: um ClienteArena da aula 12 (importe a classe de ../../app/src/rede/cliente.ts; não escreva outra);
 *  - acompanhar: o acompanhar da aula 13, com o endereço do WebSocket tirado de base:
 *    https vira wss, http vira ws, e fica só o servidor ("wss://arena.exemplo").
 *    Passe esperaMaximaMs de 30 segundos e o aoLigar.
 * O fetch do cliente vai dentro do comLimite (aula 11), com 15 segundos.
 * No bolso, o acompanhar descansa: com o AppState em "background", feche a conexão; em "active", abra de novo com
 * ?depois=N, sendo N o último evento recebido. O "inactive" não muda nada. Ao parar, tire também a inscrição do AppState.
 * As opções (fetch, aoSairDaSessao, WebSocket, esperaMs) passam adiante; os testes usam falsos.
 */
export function conectar(base: string, opcoes: OpcoesDoCliente & OpcoesAoVivo = {}): Conexao {
  throw new Error("aula 23: escreva aqui");
}
