// Aula 25: jogar sem acertar uma casa. Cada lance que as regras deixam é um botão largo, com o nome por extenso.
import type { ReactNode } from "react";
import type { LanceDamas } from "../../../contracts/arena.ts";

/** "22 para 18"; na captura, "17 para 10, captura"; com paradas, "27 para 9, captura, passando por 18". */
export function nomeDoLance(lance: LanceDamas): string {
  throw new Error("aula 25: escreva aqui");
}

/**
 * Um botão "Lances possíveis: 7", com accessibilityState.expanded, que abre e fecha a lista. Ela começa fechada.
 * Aberta, um botão por lance, com o nomeDoLance; tocar chama aoLance com o lance inteiro, sem perder as paradas.
 * Sem lances, o botão continua no lugar, desligado: "Lances possíveis: espere a sua vez".
 * Quem deixou a lista aberta a encontra aberta no próximo lance. Todo botão tem pelo menos 48 de altura.
 */
export function LancesPossiveis(props: { lances: LanceDamas[]; aoLance: (l: LanceDamas) => void }): ReactNode {
  throw new Error("aula 25: escreva aqui");
}
