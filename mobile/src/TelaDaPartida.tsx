// Aula 23: a partida no celular, ao vivo. Aulas 25 e 26: acessível e testada em dois tamanhos.
import type { ReactNode } from "react";
import type { EnvioDeLance } from "../../contracts/arena.ts";
import type { Evento, Partida } from "../../contracts/api.ts";

export interface ClienteDaTela {
  partida: (id: string) => Promise<Partida>;
  jogar?: (id: string, envio: EnvioDeLance) => Promise<Evento>;
}

export interface PropsDaTela {
  id: string;
  cliente: ClienteDaTela;
  acompanhar?: (partida: string, aoEvento: (e: Evento) => void) => () => void;
  inicial?: Partida;                    // a partida já carregada: mostre na hora, sem pedir ao cliente
  aoMudar?: (p: Partida) => void;       // avise a cada partida nova que chegar (o App guarda as abertas)
}

/**
 * Sem partida ainda: "Carregando..." e cliente.partida(id).
 * Se ela não vier: "Não deu para abrir a partida." e um botão "Tentar de novo" (aula 20).
 * Com a partida:
 *  - o TabuleiroNativo da aula 20 com largura = mínimo entre (largura da tela - 16) e 480 (useWindowDimensions);
 *  - um Text testID="situacao" com accessibilityLiveRegion="polite":
 *    "Sua vez", "Vez do adversário", "Você venceu", "Você perdeu" ou "Empate";
 *  - um View com accessibilityLabel="Lances" e um Text por lance recebido (o texto do lance, como "24-19").
 * Tocar num lance na sua vez manda cliente.jogar(id, { numero, lance }), com numero = partida.numero + 1 (o do lance novo).
 * Fora da sua vez, ou com a partida terminada, tocar não manda nada.
 * Com acompanhar: a cada evento "lance", ponha o lance na lista e peça a partida de novo; no "fim", mostre o resultado.
 * Ao sair da tela, pare de acompanhar.
 */
export function TelaDaPartida(props: PropsDaTela): ReactNode {
  throw new Error("aula 23: escreva aqui");
}
