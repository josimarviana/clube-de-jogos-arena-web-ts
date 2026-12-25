// Aula 20, pronto: uma Arena de mentira para andar pelo app sem rede. A de verdade entra na aula 23.
import type { Partida } from "../../contracts/api.ts";
import type { EstadoDamas } from "../../contracts/arena.ts";
import type { ClienteDoApp } from "./App.tsx";

const comeco = [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."];
const mesa = (id: string, nomes: string[], vez: number, tabuleiro: string[]): Partida => ({
  id, jogo: "damas", numero: 0, meuAssento: 0, situacao: { terminou: false, vencedores: [] },
  assentos: nomes.map((apelido, numero) => ({ numero, apelido })),
  estado: { jogo: "damas", vez, tabuleiro } satisfies EstadoDamas,
});
const mesas = [
  mesa("treino-1", ["carla", "visitante3"], 0, comeco),
  mesa("treino-2", ["ana", "bruno"], 1, [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "...b....", "b.b...b.", ".b.b.b.b", "b.b.b.b."]),
  mesa("treino-3", ["dani", "visitante2"], 0, ["...B....", "........", ".p......", "........", ".....p..", "........", ".b......", "......P."]),
  mesa("treino-4", ["elisa", "sem sinal"], 0, comeco),
];
const demora = (ms: number) => new Promise(pronto => setTimeout(pronto, ms));
let sinal = false;   // a mesa "sem sinal" falha na primeira vez e abre na segunda

export const arenaDeTreino: ClienteDoApp = {
  partidas: async () => { await demora(600); return mesas; },
  partida: async id => {
    await demora(1200);
    if (id === "treino-4" && !sinal) { sinal = true; throw new TypeError("Network request failed"); }
    return mesas.find(m => m.id === id)!;
  },
};
