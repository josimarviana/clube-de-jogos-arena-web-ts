// Aula 23: a partida que se atualiza sozinha. Os eventos dizem que algo mudou; a posição vem da Arena.
import type { Lance } from "../../contracts/arena.ts";
import type { Partida } from "../../contracts/api.ts";
import type { Acompanhar } from "./conexao.ts";

/** O texto que a Arena pôs no lance; sem ele, "24-20"; sem casas, o nome do jogo. */
export const textoDoLance = (l: Lance): string => {
  throw new Error("aula 23: escreva aqui");
};

export interface OQueSeguir {
  buscar: (id: string) => Promise<Partida>;
  acompanhar?: Acompanhar;
  inicial?: Partida;                    // a partida já carregada: não peça outra vez
  aoMudar?: (p: Partida) => void;       // a cada partida que chegar
}

export interface PartidaSeguida {
  partida: Partida | null;
  lances: string[];
  ligada: boolean;                      // false entre uma queda e a volta da conexão
  falhou: boolean;                      // o último pedido da partida não deu certo
  tentarDeNovo: () => void;
  entregou: () => void;                 // o lance foi entregue: se a conexão está fora do ar, peça a posição
}

/**
 * Busca a partida (se não veio a inicial) e só depois começa a acompanhar.
 *  - Cada evento "lance" entra na lista. A Arena conta a história toda no começo: isso não é motivo para pedir a partida.
 *  - Peça a partida só quando chegar um evento com numero maior que o ultimoEvento da que você já tem.
 *  - Um pedido por vez. Se chegou novidade enquanto ele andava, faça mais um no fim, e não um por evento.
 *  - Se o pedido falhou, refaça quando a conexão voltar.
 *  - Quando a partida termina e todos os eventos já chegaram, pare de acompanhar. Pare também ao sair da tela.
 */
export function usePartidaAoVivo(id: string, seguir: OQueSeguir): PartidaSeguida {
  throw new Error("aula 23: escreva aqui");
}
