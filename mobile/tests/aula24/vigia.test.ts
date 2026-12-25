// Aula 24: a vigia ouve todas as suas partidas, e não só a que está na tela.
import { describe, expect, jest, test } from "@jest/globals";
import type { Evento, Partida, ResumoDaPartida } from "../../../contracts/api.ts";
import { Avisador } from "../../src/avisos/avisador.ts";
import { MAXIMO_DE_PARTIDAS, Vigia } from "../../src/avisos/vigia.ts";
import { clienteDoApp } from "../../src/clienteDoApp.ts";
import type { Conexao } from "../../src/conexao.ts";
import { Correio } from "../../src/guarda/correio.ts";
import { guardaNaMemoria } from "../../src/guarda/guarda.ts";

const resumo = (id: string, nomes = ["ana", "beto"], terminou = false): ResumoDaPartida => ({
  id, jogo: "damas", situacao: { terminou, vencedores: [] }, assentos: nomes.map((apelido, i) => ({ numero: i as 0 | 1, apelido })),
});
/** Lances alternados: os de número par são do adversário. */
const lance = (partida: string, numero: number): Evento => ({
  tipo: "lance", partida, numero, lance: { numero, assento: numero % 2 ? 0 : 1, em: "", lance: { jogo: "damas", de: 9, para: 13, texto: `lance ${numero}` } },
});
const fim = (partida: string, numero: number): Evento => ({ tipo: "fim", partida, numero, situacao: { terminou: true, vencedores: [0] } });
const respirar = () => new Promise(ok => setTimeout(ok, 5));

/** Uma Arena de mentira: guarda os eventos, conta os pedidos e as conexões. */
async function arena(guarda = guardaNaMemoria()) {
  const eventos: Evento[] = [];
  const ligadas = new Map<string, { evento: (e: Evento) => void; ligar?: (l: boolean) => void }>();
  const abertas: string[] = [];
  const avisos: string[] = [];
  let semRede = false;
  const da = (id: string) => eventos.filter(e => e.partida === id);
  const buscar = jest.fn(async (id: string): Promise<Partida> => {
    await Promise.resolve();
    if (semRede) throw new TypeError("Network request failed");
    const lances = da(id).filter(e => e.tipo === "lance").length;
    return { ...resumo(id), meuAssento: 0, numero: lances, ultimoEvento: da(id).length,
      situacao: da(id).find(e => e.tipo === "fim")?.situacao ?? { terminou: false, vencedores: [] },
      estado: { jogo: "damas", vez: lances % 2 as 0 | 1, tabuleiro: [] } };
  });
  const avisador = await Avisador.abrir({ guarda, notificar: a => { avisos.push(a.id); } });
  const vigia = new Vigia({ apelido: "ana", buscar, avisador, acompanhar: (id, evento, ligar) => {
    abertas.push(id);
    ligadas.set(id, { evento, ligar });
    da(id).forEach(e => evento(e));                        // como a Arena: a história primeiro
    return () => { ligadas.delete(id); };
  } });
  return {
    vigia, avisador, avisos, buscar, abertas, guarda,
    ouvindo: () => [...ligadas.keys()],
    registrar: (...novos: Evento[]) => { eventos.push(...novos); },
    mandar: (...novos: Evento[]) => { eventos.push(...novos); novos.forEach(e => ligadas.get(e.partida)?.evento(e)); },
    cair: () => { semRede = true; },
    voltar: () => { semRede = false; ligadas.forEach(l => l.ligar?.(true)); },
  };
}

describe("quais partidas ouvir", () => {
  test("as suas, em andamento, de dois", async () => {
    const a = await arena();
    a.vigia.conferir([resumo("p1"), resumo("p2", ["carla", "ana"]), resumo("dos-outros", ["beto", "carla"]),
      resumo("acabou", ["ana", "beto"], true), resumo("truco", ["ana", "beto", "carla", "davi"])]);
    expect(a.ouvindo()).toEqual(["p1", "p2"]);
  });
  test("a mesma lista de novo não abre outra conexão, e a partida que sumiu é largada", async () => {
    const a = await arena();
    a.vigia.conferir([resumo("p1"), resumo("p2")]);
    a.vigia.conferir([resumo("p1"), resumo("p2")]);
    expect(a.abertas).toEqual(["p1", "p2"]);
    a.vigia.conferir([resumo("p2"), resumo("p3")]);
    expect(a.ouvindo()).toEqual(["p2", "p3"]);
    expect(a.abertas).toEqual(["p1", "p2", "p3"]);
  });
  test("há um limite de conexões", async () => {
    const a = await arena();
    a.vigia.conferir(Array.from({ length: 9 }, (_, i) => resumo("p" + i)));
    expect(MAXIMO_DE_PARTIDAS).toBe(5);
    expect(a.ouvindo()).toHaveLength(5);
  });
  test("parar larga todas, e o que chegar depois não avisa", async () => {
    const a = await arena();
    a.vigia.conferir([resumo("p1"), resumo("p2")]);
    a.mandar(lance("p1", 1), lance("p1", 2));
    a.vigia.parar();
    await respirar();
    expect(a.ouvindo()).toEqual([]);
    expect(a.avisos).toEqual([]);
  });
  test("a lista que a tela pede chega à vigia, sem outro pedido", async () => {
    const lista = [resumo("p1")];
    const partidas = jest.fn(async () => lista);
    const cliente = { partidas, jogar: async () => { throw new Error(); }, lances: async () => [] } as unknown as Conexao["cliente"];
    const conferir = jest.fn();
    const app = clienteDoApp({ cliente, acompanhar: () => () => {} }, await Correio.abrir(guardaNaMemoria(), "ana", cliente), { conferir });
    expect(await app.partidas()).toBe(lista);
    expect(conferir).toHaveBeenCalledWith(lista);
    expect(partidas).toHaveBeenCalledTimes(1);
  });
});

describe("poucos pedidos, um aviso", () => {
  test("avisa de uma partida que não está na tela", async () => {
    const a = await arena();
    a.vigia.conferir([resumo("p1"), resumo("p2")]);
    a.avisador.olhando("p1");
    a.mandar(lance("p1", 1), lance("p1", 2), lance("p2", 1), lance("p2", 2));
    await respirar();
    expect(a.avisos).toEqual(["p2:2:sua-vez"]);
  });
  test("quarenta lances de história: um pedido e um aviso, o do último", async () => {
    const a = await arena();
    a.registrar(...Array.from({ length: 40 }, (_, i) => lance("p1", i + 1)));
    a.vigia.conferir([resumo("p1")]);
    await respirar();
    expect(a.buscar).toHaveBeenCalledTimes(1);
    expect(a.avisos).toEqual(["p1:40:sua-vez"]);
  });
  test("o app abriu de novo e nada mudou: nenhum pedido", async () => {
    const antes = await arena();
    antes.registrar(lance("p1", 1), lance("p1", 2));
    antes.vigia.conferir([resumo("p1")]);
    await respirar();
    const depois = await arena(antes.guarda);
    depois.registrar(lance("p1", 1), lance("p1", 2));
    depois.vigia.conferir([resumo("p1")]);
    await respirar();
    expect(depois.buscar).not.toHaveBeenCalled();
    expect(depois.avisos).toEqual([]);
  });
  test("sem rede na hora do pedido: avisa quando a conexão volta", async () => {
    const a = await arena();
    a.vigia.conferir([resumo("p1")]);
    a.cair();
    a.mandar(lance("p1", 1), lance("p1", 2));
    await respirar();
    expect(a.avisos).toEqual([]);
    a.voltar();
    await respirar();
    expect(a.avisos).toEqual(["p1:2:sua-vez"]);
  });
  test("o fim avisa e fecha a conexão daquela partida", async () => {
    const a = await arena();
    a.vigia.conferir([resumo("p1"), resumo("p2")]);
    a.mandar(lance("p1", 1), fim("p1", 2));
    await respirar();
    expect(a.avisos).toEqual(["p1:fim"]);
    expect(a.ouvindo()).toEqual(["p2"]);
  });
});
