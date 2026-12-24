// Aula 15: compor componentes e desenhar listas. Quem está na sala de espera.
import type { ReactNode } from "react";
import type { Jogador } from "../../../contracts/api.ts";

export interface PropsDaSala {
  jogadores: Jogador[];    // quem está na sala, em qualquer ordem
  meuApelido: string;
  aoConvidar: (apelido: string, recado: string) => void;
}

/**
 * Uma <section> com:
 *  - "Sala de espera" num <h1>;
 *  - quantos estão: "1 jogador na sala", "3 jogadores na sala" ou, vazia, "Ninguém na sala ainda." (e nenhuma lista);
 *  - uma <ul> com um CartaoDoJogador por pessoa, em ordem alfabética, sem mudar a lista recebida;
 *  - no pé do cartão dos outros, um <form> com o campo "Recado para dani" e o botão "Convidar dani":
 *    ao enviar, chame aoConvidar com o apelido e o recado (sem espaços nas pontas; vazio também vale);
 *  - no pé do meu cartão, o texto "Você".
 * Quando alguém entra ou sai, o recado que eu estava escrevendo continua no cartão da mesma pessoa.
 */
export function SalaDeEspera(props: PropsDaSala): ReactNode {
  throw new Error("aula 15: escreva aqui");
}
