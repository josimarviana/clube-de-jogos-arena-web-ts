// Aula 24, pronto: três partidas da Ana que andam sozinhas, com uma conexão que cai. Nada sai do celular.
// Os lances da Ana chegam como se ela jogasse no computador, com o celular ao lado.
import type { Evento, Partida, ResumoDaPartida } from "../../../contracts/api.ts";
import type { Acompanhar } from "../conexao.ts";

type Passo = [segundo: number, partida: string, quem: string, lance: string];

const ADVERSARIOS: Record<string, string> = { p1: "carla", p2: "bruno", p3: "elisa" };
const ROTEIRO: Passo[] = [
  [2, "p1", "ana", "22-18"], [4, "p1", "carla", "11-16"], [6, "p2", "bruno", "9-14"], [8, "p1", "ana", "18-14"],
  [10, "p1", "carla", "10x17"], [13, "p3", "elisa", "12-16"], [16, "p2", "ana", "23-19"], [18, "p2", "bruno", "14x23"],
  [20, "p1", "ana", "21x14"], [22, "p1", "carla", "8-11"], [25, "p3", "fim", ""], [28, "p2", "ana", "27x18"],
];
export const SEGUNDOS = 30;
/** Do segundo 23 ao 26, a rede cai. Na volta, a Arena conta a história de novo. */
const SEM_REDE = [23, 26] as const;

export function arenaDosAvisos(aCadaSegundo: (segundo: number, pedidos: number) => void, passoMs = 1000) {
  const eventos: Evento[] = [];
  const ouvintes = new Map<{ id: string }, { aoEvento: (e: Evento) => void; aoLigar?: (ligada: boolean) => void }>();
  let segundo = 0, pedidos = 0, noAr = true;

  const da = (id: string) => eventos.filter(e => e.partida === id);
  const partida = (id: string): Partida => {
    const lances = da(id).filter(e => e.tipo === "lance");
    const fim = da(id).find(e => e.tipo === "fim");
    const ultimo = lances.at(-1)?.lance?.assento;
    return {
      id, jogo: "damas", meuAssento: 0, numero: lances.length, ultimoEvento: da(id).length,
      assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: ADVERSARIOS[id]! }],
      situacao: fim?.situacao ?? { terminou: false, vencedores: [] },
      estado: { jogo: "damas", vez: ultimo === 0 ? 1 : 0, tabuleiro: [] },
    };
  };
  const mandar = ([, id, quem, texto]: Passo) => {
    const numero = da(id).length + 1;
    const assento = quem === "ana" ? 0 : 1;
    const [de, para] = texto.split(/[-x]/).map(Number);
    const e: Evento = quem === "fim" ? { tipo: "fim", partida: id, numero, situacao: { terminou: true, vencedores: [0], motivo: "abandono" } }
      : { tipo: "lance", partida: id, numero, lance: { numero, assento, em: "", lance: { jogo: "damas", de: de!, para: para!, texto } } };
    eventos.push(e);
    if (noAr) ouvintes.forEach((o, { id: alvo }) => { if (alvo === id) o.aoEvento(e); });
  };
  const contar = (id: string, o: { aoEvento: (e: Evento) => void; aoLigar?: (ligada: boolean) => void }) => {
    o.aoLigar?.(true);
    da(id).forEach(e => o.aoEvento(e));
  };

  const relogio = setInterval(() => {
    segundo++;
    if (segundo === SEM_REDE[0]) { noAr = false; ouvintes.forEach(o => o.aoLigar?.(false)); }
    if (segundo === SEM_REDE[1]) { noAr = true; ouvintes.forEach((o, { id }) => contar(id, o)); }
    ROTEIRO.filter(p => p[0] === segundo).forEach(mandar);
    aCadaSegundo(segundo, pedidos);
    if (segundo >= SEGUNDOS) clearInterval(relogio);
  }, passoMs);

  const acompanhar: Acompanhar = (id, aoEvento, aoLigar) => {
    const ouvinte = { id };
    ouvintes.set(ouvinte, { aoEvento, aoLigar });
    if (noAr) contar(id, { aoEvento, aoLigar });
    return () => { ouvintes.delete(ouvinte); };
  };
  return {
    acompanhar,
    partidas: (): Partida[] => Object.keys(ADVERSARIOS).map(partida),
    lista: (): ResumoDaPartida[] => Object.keys(ADVERSARIOS).map(partida),
    buscar: async (id: string): Promise<Partida> => { pedidos++; if (!noAr) throw new TypeError("Network request failed"); return partida(id); },
    parar: () => clearInterval(relogio),
  };
}
