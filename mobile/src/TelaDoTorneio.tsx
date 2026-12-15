// Aula 28: o torneio no celular. Usa as mesmas funções do site (app/src/torneio/tabela.ts).
import type { ClienteArena } from "../../app/src/rede/cliente.ts";

export interface PropsDaTelaDoTorneio {
  id: string;
  cliente: Pick<ClienteArena, "torneio" | "rodadas" | "inscrever">;
  apelido: string;
  agora?: () => Date;
}

/**
 * O mesmo que a página do site, em componentes do React Native, dentro de uma ScrollView:
 *  - "Carregando..." até chegar; o nome num Text com accessibilityRole="header";
 *  - o estado (rotuloDoEstado), "<n> inscritos", "Campeão: <apelido>" quando houver;
 *  - "Você está inscrito" ou "Você está em <n>º lugar";
 *  - o botão "Inscrever-me" (accessibilityRole="button", pelo menos 48 de altura) só quando podeInscrever;
 *    enquanto envia, accessibilityState={{ disabled: true }} (um toque duplo não inscreve duas vezes); erro da Arena num Text com o title;
 *  - "Classificação" (header) e uma linha por jogador: "1º beto (E.E. Afonso Arinos): 2 pontos" (sem escola, sem parênteses);
 *  - "Escolas" (header), se houver: "1º IFTM Paracatu: 2,5 pontos, 2 jogadores";
 *  - "Rodada N" (header) e as linhasDaRodada; a linha de quem olha tem accessibilityLabel "<texto>, sua partida".
 */
export function TelaDoTorneio(props: PropsDaTelaDoTorneio): never { throw new Error("aula 28: escreva aqui"); }
