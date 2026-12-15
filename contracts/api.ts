// Os corpos da API da Arena (contracts/openapi.yaml) em TypeScript. Os lances e estados vêm de arena.ts.
import type { Assento as NumeroDoAssento, Estado, Jogo, Lance, Situacao } from "./arena.ts";

export type Papel = "jogador" | "arbitro" | "admin";

export interface Cadastro { apelido: string; email: string; senha: string; escola?: string }
export interface Jogador { apelido: string; escola?: string; papel: Papel; elo: Record<string, number> }
export interface Token { token: string; expira: string }

export interface Ritmo { minutos: number; incrementoSegundos: number }
export interface Assento { numero: NumeroDoAssento; apelido: string; ia?: boolean }

export interface ResumoDaPartida {
  id: string;
  jogo: Jogo;
  variante?: string;
  assentos: Assento[];
  situacao: Situacao;
}

export interface Partida extends ResumoDaPartida {
  regra?: string;
  numero: number;                    // quantos lances já foram jogados
  estado: Estado;
  meuAssento?: NumeroDoAssento;      // ausente para quem só assiste
  relogio?: Record<string, number>;  // assento -> milissegundos restantes
  ultimoEvento?: number;             // o "depois" para seguir a partida
}

export interface NovaPartida { jogo: Jogo; variante?: string; regra?: string; adversarios?: string[]; ritmo?: Ritmo }

export interface LanceJogado { numero: number; assento: NumeroDoAssento; lance: Lance; em: string }

export type TipoDeEvento = "lance" | "fim" | "relogio" | "empate-proposto" | "partida-criada" | "chat";

export interface Evento {
  tipo: TipoDeEvento;
  partida: string;
  numero: number;                    // posição do evento na partida: o N de ?depois=N
  lance?: LanceJogado;
  assento?: NumeroDoAssento;         // quem propôs, no empate-proposto
  situacao?: Situacao;               // no fim
  relogio?: Record<string, number>;
  texto?: string;                    // só no chat
}

export interface Vencedor { apelido: string; vitorias: number }
export interface LinhaDoRanking { apelido: string; elo: number; partidas?: number }

/** Os erros da Arena (RFC 9457). */
export interface Problema {
  type: string;                      // "/erros/lance-ilegal", "/erros/fora-da-vez"...
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  lancesLegais?: Lance[];
}
