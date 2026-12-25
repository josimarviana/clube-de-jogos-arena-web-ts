// Aula 20: o app inteiro, com navegação em pilha (React Navigation). Aula 23: a partida ao vivo.
import type { ReactNode } from "react";
import type { Partida, ResumoDaPartida } from "../../contracts/api.ts";
import type { Permissao } from "./avisos/ConviteDeAviso.tsx";
import type { Acompanhar } from "./conexao.ts";
import type { Guarda } from "./guarda/guarda.ts";
import type { ClienteDaTela } from "./TelaDaPartida.tsx";

export interface ClienteDoApp extends ClienteDaTela {
  partidas: () => Promise<ResumoDaPartida[]>;
  partida: (id: string) => Promise<Partida>;
  acompanhar?: Acompanhar;   // aula 23
}

/** Aula 24: o que o App precisa para os avisos. */
export interface AvisosDoApp {
  permissao: Permissao;
  olhando: (partida: string | null) => void;                       // a partida que está na tela
  aoTocar: (ouvinte: (partida: string) => void) => () => void;     // a pessoa tocou no aviso
}

/**
 * Um NavigationContainer com uma pilha de duas telas:
 *  - "Partidas": a ListaDePartidas da aula 19 com cliente.partidas;
 *  - "Partida": a partida aberta, com o TabuleiroNativo do tamanho da tela (useWindowDimensions, no máximo 480),
 *    um texto "Sua vez" ou "Vez do adversário" e um botão "Voltar para as partidas".
 *    Na aula 23, esta tela passa a ser a TelaDaPartida, com o cliente, o cliente.acompanhar,
 *    a partida guardada em inicial e o aoMudar para guardar cada partida nova.
 * Enquanto a partida não chega: "Carregando...". Se não abrir: "Não deu para abrir a partida." e um botão "Tentar de novo".
 * O Voltar do celular faz o mesmo que o botão. A lista fica embaixo: voltar não busca a lista outra vez.
 * Dois toques rápidos na mesma linha abrem uma partida só.
 * Voltar e abrir a mesma partida de novo mostra a partida na hora, sem "Carregando..." e sem pedir ao cliente outra vez:
 * guarde as partidas abertas fora da tela (por exemplo, num Map dentro de um useState no App).
 * Aula 21: mais uma tela na pilha, "Marcador", com o MarcadorDeTruco, aberta por um botão "Marcador de truco"
 * embaixo da lista. O Voltar do celular traz a lista de volta.
 * Aula 22: a guarda, quando vier, vai para o MarcadorDeTruco.
 * Aula 24: quando os avisos vierem,
 *  - a tela "Partida" chama avisos.olhando(id) enquanto está à frente, e avisos.olhando(null) quando sai (useFocusEffect);
 *  - o ConviteDeAviso aparece embaixo da partida só quando você joga nela, ela já começou e a vez é do adversário;
 *  - tocar num aviso (avisos.aoTocar) abre a partida dele, de qualquer tela. Se outra partida estiver aberta, o tabuleiro
 *    dela não pode aparecer na nova, e um toque em "Voltar para as partidas" leva à lista.
 */
export function App(props: { cliente: ClienteDoApp; guarda?: Guarda; avisos?: AvisosDoApp }): ReactNode {
  throw new Error("aula 20: escreva aqui");
}
