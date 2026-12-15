// Aula 28: a página do torneio no site.
import type { ClienteArena } from "../rede/cliente.ts";

export interface PropsDoTorneio {
  id: string;
  cliente: Pick<ClienteArena, "torneio" | "rodadas" | "inscrever">;
  apelido: string;                // quem está olhando
  agora?: () => Date;             // para os testes; o padrão é o relógio de verdade
}

/**
 * Busca o torneio e as rodadas. Mostra "Carregando..." até chegarem. Depois:
 *  - um <h1> com o nome; o estado com rotuloDoEstado ("Inscrições abertas"...); "<n> inscritos";
 *  - "Campeão: <apelido>" quando houver campeão;
 *  - o botão "Inscrever-me" só quando podeInscrever; enquanto envia, ele fica desligado (disabled);
 *    depois da inscrição, busca o torneio de novo; um erro da Arena aparece num role="alert" com o title;
 *  - "Você está inscrito" (nas inscrições) ou "Você está em <n>º lugar" (depois), se a pessoa estiver na classificação;
 *  - uma <table> com <caption>Classificação</caption> e colunas Posição, Jogador, Escola, Pontos (pontosEmTexto);
 *    a linha de quem olha leva aria-current="true";
 *  - se houver escolas, outra <table> com <caption>Escolas</caption> e colunas Posição, Escola, Jogadores, Pontos;
 *  - cada rodada numa <section aria-label="Rodada N"> com <h2>Rodada N</h2> e uma lista com linhasDaRodada;
 *    o item de quem olha leva aria-current="true".
 */
export function PaginaDoTorneio(props: PropsDoTorneio): never { throw new Error("aula 28: escreva aqui"); }
