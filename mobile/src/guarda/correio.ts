// Aula 23: o lance sai da tela, passa pela fila da aula 22 e chega à Arena. A tela ouve o que aconteceu com ele.
import type { EnvioDeLance, Lance } from "../../../contracts/arena.ts";
import type { ArenaDosLances } from "./entregarLance.ts";
import type { Guarda } from "./guarda.ts";

/** enviando: a caminho. guardado: não chegou, espera na fila. recusado: a Arena não aceitou, pelo motivo. */
export interface Recado { tipo: "enviando" | "guardado" | "recusado"; lance: Lance; motivo?: string }

export class Correio {
  /**
   * Abre a FilaDeEnvio da chave "lances:" + apelido, com o entregarLance. A fila é de quem entrou: num celular
   * emprestado, o lance da Ana não vai com o token do Bruno. O que já estava na fila começa como "guardado".
   */
  static async abrir(guarda: Guarda, apelido: string, arena: ArenaDosLances): Promise<Correio> {
    throw new Error("aula 23: escreva aqui");
  }

  /** Põe o lance na fila e tenta mandar. Um lance por partida: se já há um esperando, não faz nada. Não rejeita. */
  async jogar(partida: string, envio: EnvioDeLance): Promise<void> { throw new Error("aula 23: escreva aqui"); }

  /** Tenta mandar tudo o que está na fila. O que sobrar volta a ser "guardado". */
  async tentar(): Promise<void> { throw new Error("aula 23: escreva aqui"); }

  /** Conta o recado de agora (null: nada a dizer) e cada recado novo daquela partida. Devolve a função que para. */
  ouvir(partida: string, ouvinte: (r: Recado | null) => void): () => void { throw new Error("aula 23: escreva aqui"); }

  /** Tenta agora e a cada volta do app para a frente (o enviarAoVoltar da aula 22). Devolve a função que para. */
  ligar(): () => void { throw new Error("aula 23: escreva aqui"); }
}
