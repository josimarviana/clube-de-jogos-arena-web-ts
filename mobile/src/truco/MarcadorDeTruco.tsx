// Aula 21: a tela do marcador de truco. Aula 22: o placar guardado no celular. Aula 25: acessível.
import type { ReactNode } from "react";
import type { Guarda } from "../guarda/guarda.ts";
import type { RegrasDoMarcador } from "./marcador.ts";

export interface PropsDoMarcador {
  regras?: Partial<RegrasDoMarcador>;
  nomes?: readonly [string, string];   // padrão: ["Nós", "Eles"]
  pausa?: number;                      // padrão: 400 ms; um toque antes disso, depois de outro, não vale
  guarda?: Guarda;                     // aula 22: com guarda, o placar volta depois de fechar o app
}

/**
 * A tela, usando marcar() da aula 21:
 *  - um Text testID="pontos-0" (e "pontos-1") só com o número, e accessibilityLabel "Nós: 3 pontos" ("1 ponto" no singular);
 *  - um Text testID="valor" com accessibilityLiveRegion="polite":
 *      "A mão vale 1"; "Truco! Esperando resposta" (ou Seis!, Nove!, Doze!); "Mão de onze"; "Mão de ferro: vale 1";
 *      no fim, "Fim: vitória de Nós";
 *  - botões (Pressable com accessibilityRole="button") com accessibilityLabel "<nome>: <ação>":
 *      "Nós: Truco!" (ou Seis!...) quando a dupla pode pedir;
 *      "Nós: aceitar" e "Nós: correr" quando ela pode responder (a um pedido ou na mão de onze dela);
 *      "Nós: ganhou a mão" quando não há pedido nem decisão de mão de onze;
 *    e mais "Empatou" (nas mesmas horas do "ganhou a mão"), "Desfazer" (quando há o que desfazer) e,
 *    depois do fim, "Nova partida". Desfazer também volta de uma partida nova para a que acabou.
 *  - o toque duplo: depois de um toque aceito, os toques dos próximos pausa ms não fazem nada, em nenhum botão
 *    (o segundo toque pode cair noutro botão, que apareceu no lugar do primeiro). Com pausa={0}, todos valem.
 * Aula 22: com guarda, mostre "Carregando..." até carregarPassos() responder, e só então comece a salvar, com
 * salvarPassos(), depois de cada mudança. Quem salva antes de ler escreve 0 a 0 por cima do placar.
 * Se não der para ler ou para salvar, o marcador continua contando e mostra, com accessibilityRole="alert",
 * "O placar não está sendo guardado neste celular.". Depois de uma leitura que falhou, não salve nada.
 * Aula 25: todo botão tem pelo menos 48 de altura (height ou minHeight) e, se disser a largura, 48 de largura.
 * A tela fica num ScrollView. O nome e os pontos de cada dupla são um grupo só (accessible, com accessibilityLabel).
 * Só o número grande do placar tem maxFontSizeMultiplier, de 1.5 ou mais. O texto do valor é um Anunciado (jaNaTela).
 */
export function MarcadorDeTruco(props: PropsDoMarcador): ReactNode {
  throw new Error("aula 21: escreva aqui");
}
