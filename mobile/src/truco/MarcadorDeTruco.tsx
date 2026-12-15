// Aula 21: a tela do marcador de truco. Aula 22: o placar guardado no celular. Aula 25: acessível.
import type { ReactNode } from "react";
import type { Guarda } from "../guarda/guarda.ts";
import type { RegrasDoMarcador } from "./marcador.ts";

export interface PropsDoMarcador {
  regras?: Partial<RegrasDoMarcador>;
  nomes?: readonly [string, string];   // padrão: ["Nós", "Eles"]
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
 *    depois do fim, "Nova partida".
 * Aula 22: com guarda, mostre "Carregando..." até carregarMarcador() responder e salve com salvarMarcador()
 * depois de cada mudança.
 * Aula 25: todo botão tem pelo menos 44 de altura (height ou minHeight) e, se disser a largura, 44 de largura.
 */
export function MarcadorDeTruco(props: PropsDoMarcador): ReactNode {
  throw new Error("aula 21: escreva aqui");
}
