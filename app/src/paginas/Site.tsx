// Aula 27: o Clube da aula 17 ligado à Arena de verdade. Ver é livre; para jogar, a pessoa entra.
import type { ReactNode } from "react";

/**
 * base é o endereço da API: "https://clube.exemplo/api/v1" ou só "/api/v1", o do servidor de onde o site veio.
 *  - Um ClienteArena (aula 12) para o site inteiro. O Clube recebe dele o ranking, o perfil (o jogador(), novo) e o cadastrar,
 *    e a prop partidas, com o cliente e o acompanhar da aula 13.
 *  - O WebSocket fica no mesmo servidor de base: https vira wss, http vira ws ("wss://clube.exemplo"). Use new URL(base, location.href).
 *  - Acima do Clube, <section className="conta" aria-label="Sua conta">:
 *    quem não entrou vê o formulário (Apelido, Senha, Entrar); se a Arena recusar, o motivo aparece num role="alert";
 *    quem entrou lê "Você entrou como ana.", tem o botão Sair e a <ul aria-label="Suas partidas">, com as suas
 *    partidas de damas em andamento: um link "Damas contra carla" para /partidas/{id}.
 *  - Ao entrar, ao sair ou quando o token vence (aoSairDaSessao), a partida aberta é pedida de novo. A key do Clube resolve.
 */
export function Site({ base }: { base: string }): ReactNode {
  throw new Error("aula 27: escreva aqui");
}
