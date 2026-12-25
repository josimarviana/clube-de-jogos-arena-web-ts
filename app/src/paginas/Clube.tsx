// Aulas 17 e 18: as rotas do clube. Cada tela tem um endereço, e o botão Voltar funciona.
import type { ReactNode } from "react";
import type { Jogo } from "../../../contracts/arena.ts";
import type { Cadastro, Jogador, LinhaDoRanking } from "../../../contracts/api.ts";
import type { PropsDaPagina } from "./PaginaDaPartida.tsx";

/** O que o site pede à Arena. Nos testes e na página de exemplo, ela é de mentira. */
export interface ArenaDoClube {
  ranking: (jogo: Jogo, sinal: AbortSignal) => Promise<LinhaDoRanking[]>;
  perfil: (apelido: string, sinal: AbortSignal) => Promise<Jogador>;
  cadastrar: (dados: Cadastro) => Promise<Jogador>;
}

export interface PropsDoClube {
  arena: ArenaDoClube;
  partidas?: Omit<PropsDaPagina, "id">;   // aula 18
}

/**
 * Um <nav aria-label="Principal"> com os links "Início" (/), "Ranking" (/ranking) e "Cadastro" (/cadastro), e um <main> com a tela do endereço:
 *  - "/": o título "Clube de Jogos";
 *  - "/ranking": o título "Ranking" e o seu PainelDoRanking (aula 16);
 *  - "/jogadores/:apelido": o título "Perfil de <apelido>" e o seu CartaoDoJogador (aula 15).
 *    Enquanto procura: "Procurando…". Num role="alert": "Ninguém no clube usa o apelido <apelido>." (ErroDaArena com status 404)
 *    ou "Não deu para carregar o perfil. Tente de novo." (o resto);
 *  - "/cadastro": o título "Cadastro" e o seu Cadastro; quando a Arena aceita, abre o perfil da pessoa,
 *    no lugar do formulário no histórico;
 *  - "/partidas/:id" (aula 18, só se vier a prop partidas): o título "Partida <id>" e a sua PaginaDaPartida;
 *  - qualquer outro: o título "Página não encontrada" e um link "Voltar ao início".
 * O título é um <h1 tabIndex={-1}>. Ele também vai para a aba, como "Ranking · Arena do Córrego Rico",
 * e recebe o foco quando a pessoa troca de tela (na chegada, não).
 * Quem usa o Clube põe o roteador em volta: <BrowserRouter> na página, <MemoryRouter> nos testes.
 */
export function Clube(props: PropsDoClube): ReactNode {
  throw new Error("aula 17: escreva aqui");
}
