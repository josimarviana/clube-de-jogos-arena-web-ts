// Aula 23: a partida no celular, ao vivo. Aulas 25 e 26: acessível e testada em dois tamanhos.
import type { ReactNode } from "react";
import type { EnvioDeLance } from "../../contracts/arena.ts";
import type { Partida } from "../../contracts/api.ts";
import type { Acompanhar } from "./conexao.ts";
import type { Recado } from "./guarda/correio.ts";

export interface ClienteDaTela {
  partida: (id: string) => Promise<Partida>;
  jogar?: (id: string, envio: EnvioDeLance) => Promise<unknown>;
  recados?: (id: string, ouvinte: (r: Recado | null) => void) => () => void;   // o ouvir do Correio
  tentar?: () => Promise<void>;                                                // o tentar do Correio
}

export interface PropsDaTela {
  id: string;
  cliente: ClienteDaTela;
  acompanhar?: Acompanhar;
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
 * A partida, a lista e a conexão vêm do usePartidaAoVivo.
 * Tocar num lance na sua vez: ache em lancesLegais (aula 9) o que tem o mesmo de e o mesmo para, e mande-o inteiro com
 * cliente.jogar(id, { numero, lance }), numero = partida.numero + 1 (o do lance novo).
 *  - Não está nos legais: não mande, e escreva num Text testID="erro" "As regras não deixam ir da casa 24 para a 13."
 *  - Fora da sua vez, com a partida terminada, com um lance a caminho ou guardado: tocar não manda nada.
 *  - Se o jogar rejeitar: "Lance recusado: " e a mensagem, no mesmo Text.
 * Com a conexão fora do ar, um Text testID="conexao": "Sem conexão. Reconectando...".
 * Com cliente.recados, um Text testID="recado":
 *  - "Enviando 24-20..."
 *  - "O lance 24-20 ainda não chegou à Arena. Está guardado e vai quando a rede voltar.", com um botão "Enviar agora"
 *  - "O lance 24-20 não valeu: " e o motivo. Depois dele, a pessoa pode jogar outro.
 * Aula 25: antes do tabuleiro, nesta ordem, um Text testID="ultimo" ("Nenhum lance ainda" ou "Último lance: 11-16"),
 * a situacao, os avisos e os LancesPossiveis. Todos os textos que mudam são um Anunciado; o erro é urgente.
 *  - enquanto chegaram menos lances do que partida.numero, não mostre o ultimo: a história não deve ser falada;
 *  - os LancesPossiveis só para quem joga, até a partida acabar. Fora da sua vez, ou com um lance a caminho ou
 *    guardado, passe uma lista vazia.
 */
export function TelaDaPartida(props: PropsDaTela): ReactNode {
  throw new Error("aula 23: escreva aqui");
}
