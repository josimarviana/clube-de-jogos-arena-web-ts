// Aula 20: o app inteiro, com navegação em pilha (React Navigation).
import type { ReactNode } from "react";
import type { Partida, ResumoDaPartida } from "../../contracts/api.ts";

export interface ClienteDoApp {
  partidas: () => Promise<ResumoDaPartida[]>;
  partida: (id: string) => Promise<Partida>;
}

/**
 * Um NavigationContainer com uma pilha de duas telas:
 *  - "Partidas": a ListaDePartidas da aula 19 com cliente.partidas;
 *  - "Partida": a partida aberta, com o TabuleiroNativo do tamanho da tela (useWindowDimensions, no máximo 480),
 *    um texto "Sua vez" ou "Vez do adversário" e um botão "Voltar para as partidas".
 * Voltar e abrir a mesma partida de novo mostra a partida na hora, sem "Carregando..." e sem pedir ao cliente outra vez:
 * guarde as partidas abertas fora da tela (por exemplo, num Map dentro de um useRef no App).
 */
export function App(props: { cliente: ClienteDoApp }): ReactNode {
  throw new Error("aula 20: escreva aqui");
}

/** O app de verdade, para o Expo. Troque o endereço pelo da sua Arena. */
export function AppDeVerdade(): ReactNode {
  throw new Error("aula 20: escreva aqui");
}
