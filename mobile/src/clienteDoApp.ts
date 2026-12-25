// Aula 23: junta as peças. O que o App recebe: o cliente do site, o ao vivo e o correio dos lances.
import type { ClienteDoApp } from "./App.tsx";
import type { Conexao } from "./conexao.ts";
import type { Correio } from "./guarda/correio.ts";

/**
 * partidas e partida vêm do cliente; jogar, recados (o ouvir) e tentar vêm do correio.
 * O acompanhar é o da conexão, com um acréscimo: cada vez que ela abre, o correio tenta de novo.
 */
export function clienteDoApp(conexao: Conexao, correio: Correio): ClienteDoApp {
  throw new Error("aula 23: escreva aqui");
}
