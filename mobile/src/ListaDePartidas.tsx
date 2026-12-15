// Aula 19: React Native. A lista de partidas no celular.
import type { ReactNode } from "react";
import type { ResumoDaPartida } from "../../contracts/api.ts";

export interface PropsDaLista {
  carregar: () => Promise<ResumoDaPartida[]>;
  aoAbrir: (id: string) => void;
}

/**
 * Uma FlatList com testID="lista-de-partidas" e uma linha por partida:
 *  - um Pressable com accessibilityRole="button" e o texto "damas: ana x beto" (o jogo e os apelidos dos assentos);
 *  - tocar na linha chama aoAbrir(id).
 * Enquanto carrega pela primeira vez: "Carregando...". Lista vazia: "Nenhuma partida por aqui."
 * Se carregar falhar: "Não deu para carregar as partidas." e um botão "Tentar de novo".
 * Puxar para atualizar (refreshing e onRefresh da FlatList) carrega de novo.
 * Aula 25: as linhas e o botão têm pelo menos 44 de altura (height ou minHeight).
 */
export function ListaDePartidas(props: PropsDaLista): ReactNode {
  throw new Error("aula 19: escreva aqui");
}
