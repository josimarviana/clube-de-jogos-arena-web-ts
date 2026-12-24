// Aula 17: uma Arena de mentira para o site do clube. Nada sai do navegador, e um F5 apaga os cadastros novos.
import type { Jogo } from "../../../contracts/arena.ts";
import type { Cadastro, Jogador, LinhaDoRanking } from "../../../contracts/api.ts";
import { ErroDaArena } from "./cliente.ts";

const clube = new Map<string, Jogador>([
  ["ana", { apelido: "ana", papel: "jogador", escola: "Instituto Buriti Dourado", elo: { damas: 1420, xadrez: 1310 } }],
  ["bruno", { apelido: "bruno", papel: "jogador", escola: "Instituto Buriti Dourado", elo: { damas: 1180, baralho: 1290 } }],
  ["carla", { apelido: "carla", papel: "jogador", escola: "Instituto Buriti Dourado", elo: { damas: 1405, xadrez: 1380 } }],
]);

function responder<T>(conta: () => T): Promise<T> {
  return new Promise((cumprir, rejeitar) => setTimeout(() => {
    try { cumprir(conta()); } catch (e) { rejeitar(e); }
  }, 400));
}
const recusar = (status: number, type: string, title: string): never => { throw new ErroDaArena({ type, title, status }); };

export const arenaDeMentira = {
  ranking: (jogo: Jogo) => responder<LinhaDoRanking[]>(() =>
    [...clube.values()].filter(j => j.elo[jogo]).sort((a, b) => b.elo[jogo]! - a.elo[jogo]!)
      .map((j, i) => ({ posicao: i + 1, apelido: j.apelido, elo: j.elo[jogo]!, partidas: 10 }))),
  perfil: (apelido: string) => responder<Jogador>(() =>
    clube.get(apelido) ?? recusar(404, "/erros/jogador-desconhecido", "Esse jogador não existe")),
  cadastrar: (d: Cadastro) => responder<Jogador>(() => {
    if (!/^[a-z0-9_]{3,20}$/.test(d.apelido) || !d.email.includes("@") || d.senha.length < 8)
      recusar(400, "/erros/pedido-invalido", "O cadastro tem campos inválidos");
    if (clube.has(d.apelido)) recusar(409, "/erros/apelido-em-uso", "Esse apelido já tem dono");
    const novo: Jogador = { apelido: d.apelido, papel: "jogador", elo: {}, ...(d.escola ? { escola: d.escola } : {}) };
    clube.set(d.apelido, novo);
    return novo;
  }),
};
