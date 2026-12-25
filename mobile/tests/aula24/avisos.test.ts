// Aula 24: "é a sua vez" chega uma vez só.
import { describe, expect, jest, test } from "@jest/globals";
import type { Evento, Partida } from "../../../contracts/api.ts";
import { guardaNaMemoria } from "../../src/guarda/guarda.ts";
import { Avisador, CHAVE_DOS_AVISOS, type Aviso } from "../../src/avisos/avisador.ts";
import { roteiro } from "../apoio/servidor-do-roteiro.ts";

const partida: Pick<Partida, "id" | "jogo" | "assentos" | "meuAssento"> = {
  id: "p1", jogo: "damas", meuAssento: 0, assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }],
};
/** Os eventos da partida curta do juiz, como a Arena manda. */
const eventos: Evento[] = roteiro.lances.map((l, i) => ({
  tipo: "lance", partida: "p1", numero: i + 1, lance: { numero: i + 1, assento: l.assento as 0 | 1, lance: l.lance, em: "" },
}));
const fim: Evento = { tipo: "fim", partida: "p1", numero: eventos.length + 1, situacao: roteiro.fim };
const doAdversario = roteiro.lances.filter(l => l.assento === 1).length;

async function avisador(guarda = guardaNaMemoria()) {
  const avisos: Aviso[] = [];
  const a = await Avisador.abrir({ notificar: x => { avisos.push(x); }, guarda });
  return { a, avisos, guarda };
}

describe("é a sua vez", () => {
  test("um aviso por lance do adversário, nenhum pelos seus", async () => {
    const { a, avisos } = await avisador();
    for (const e of eventos) await a.receber(partida, e);
    expect(avisos).toHaveLength(doAdversario);
    expect(avisos[0]).toEqual({ id: "p1:2:sua-vez", partida: "p1", titulo: "É a sua vez", corpo: `beto jogou ${roteiro.lances[1]!.lance.texto}.` });
  });
  test("a reconexão repete os eventos e ninguém é avisado de novo", async () => {
    const { a, avisos } = await avisador();
    for (const e of eventos.slice(0, 6)) await a.receber(partida, e);
    const antes = avisos.length;
    for (const e of eventos.slice(0, 6)) await a.receber(partida, e);   // ?depois=0 de novo
    await a.receber(partida, eventos[3]!);
    expect(avisos).toHaveLength(antes);
    for (const e of eventos.slice(6)) await a.receber(partida, e);
    expect(avisos).toHaveLength(doAdversario);
  });
  test("o app fechou e abriu: o que já foi avisado não volta", async () => {
    const g = guardaNaMemoria();
    const primeiro = await avisador(g);
    for (const e of eventos.slice(0, 4)) await primeiro.a.receber(partida, e);
    expect(g.dados.has(CHAVE_DOS_AVISOS)).toBe(true);
    const segundo = await avisador(g);
    for (const e of eventos) await segundo.a.receber(partida, e);
    expect([...primeiro.avisos, ...segundo.avisos].map(x => x.id)).toEqual(
      eventos.filter(e => e.lance!.assento === 1).map(e => `p1:${e.numero}:sua-vez`));
  });
  test("quem está olhando a partida não recebe aviso, e sair não traz o aviso de volta", async () => {
    const { a, avisos } = await avisador();
    a.olhando("p1");
    for (const e of eventos.slice(0, 4)) await a.receber(partida, e);
    expect(avisos).toEqual([]);
    a.olhando(null);
    for (const e of eventos.slice(0, 4)) await a.receber(partida, e);
    expect(avisos).toEqual([]);
    await a.receber(partida, eventos[5]!);
    expect(avisos.map(x => x.id)).toEqual(["p1:6:sua-vez"]);
  });
  test("olhar outra partida não cala esta", async () => {
    const { a, avisos } = await avisador();
    a.olhando("p2");
    await a.receber(partida, eventos[1]!);
    expect(avisos).toHaveLength(1);
  });
  test("quem só assiste, e mesa de quatro, não recebem aviso de vez", async () => {
    const { a, avisos } = await avisador();
    await a.receber({ ...partida, meuAssento: undefined }, eventos[1]!);
    const quatro = { ...partida, id: "p4", assentos: [0, 1, 2, 3].map(n => ({ numero: n as 0 | 1 | 2 | 3, apelido: "j" + n })) };
    await a.receber(quatro, { ...eventos[1]!, partida: "p4" });
    expect(avisos).toEqual([]);
  });
  test("se notificar falhar, o próximo repetido avisa", async () => {
    let vezes = 0;
    const avisos: Aviso[] = [];
    const a = await Avisador.abrir({ notificar: x => { if (vezes++ === 0) throw new Error("sem permissão"); avisos.push(x); } });
    await a.receber(partida, eventos[1]!).catch(() => {});
    await a.receber(partida, eventos[1]!);
    expect(avisos.map(x => x.id)).toEqual(["p1:2:sua-vez"]);
  });
  test("dois eventos ao mesmo tempo não avisam duas vezes", async () => {
    const notificar = jest.fn(async () => { await new Promise(ok => setTimeout(ok, 5)); });
    const a = await Avisador.abrir({ notificar });
    await Promise.all([a.receber(partida, eventos[1]!), a.receber(partida, eventos[1]!)]);
    expect(notificar).toHaveBeenCalledTimes(1);
  });
});

describe("o aviso que ficou velho", () => {
  const andamento = (numero: number) => ({ ...partida, numero, situacao: { terminou: false, vencedores: [] } });
  test("um lance que já teve resposta conta como visto, e não avisa", async () => {
    const { a, avisos } = await avisador();
    for (const e of eventos.slice(0, 6)) await a.receber(andamento(6), e);
    expect(avisos.map(x => x.id)).toEqual(["p1:6:sua-vez"]);
    expect(a.jaViu("p1", 6)).toBe(true);
    expect(a.jaViu("p1", 7)).toBe(false);
    expect(a.jaViu("p2", 1)).toBe(false);
  });
  test("o último lance e o fim chegam juntos: só o fim avisa", async () => {
    const { a, avisos } = await avisador();
    const acabou = { ...partida, numero: 2, situacao: { terminou: true, vencedores: [1 as const] } };
    await a.receber(acabou, eventos[1]!);
    await a.receber(acabou, { ...fim, numero: 3, situacao: acabou.situacao });
    expect(avisos.map(x => x.corpo)).toEqual(["Você perdeu."]);
  });
  test("você jogou, até em outro aparelho: o aviso da partida sai da bandeja", async () => {
    const retirar = jest.fn<(p: string) => void>();
    const a = await Avisador.abrir({ notificar: () => {}, retirar });
    await a.receber(partida, eventos[1]!);
    expect(retirar).not.toHaveBeenCalled();
    await a.receber(partida, eventos[2]!);
    expect(retirar.mock.calls).toEqual([["p1"]]);
  });
  test("abrir a partida tira o aviso dela; sair não tira nada", async () => {
    const retirar = jest.fn((_p: string) => { throw new Error("o sistema não deixou"); });
    const a = await Avisador.abrir({ notificar: () => {}, retirar });
    a.olhando("p2");
    a.olhando(null);
    expect(retirar.mock.calls).toEqual([["p2"]]);
  });
});

describe("de quem é o aviso", () => {
  test("no celular emprestado, cada apelido tem os seus vistos", async () => {
    const guarda = guardaNaMemoria();
    const avisos: string[] = [];
    const notificar = (x: Aviso) => { avisos.push(x.id); };
    const daAna = await Avisador.abrir({ notificar, guarda, apelido: "ana" });
    await daAna.receber(partida, eventos[1]!);
    const daCarla = await Avisador.abrir({ notificar, guarda, apelido: "carla" });
    expect(daCarla.jaViu("p1", 2)).toBe(false);
    const daAnaDeNovo = await Avisador.abrir({ notificar, guarda, apelido: "ana" });
    expect(daAnaDeNovo.jaViu("p1", 2)).toBe(true);
  });
  test.each(["não é JSON", "[1,2]", "null"])("uma guarda estragada (%s) não impede de avisar", async texto => {
    const { a, avisos } = await avisador(guardaNaMemoria({ [CHAVE_DOS_AVISOS]: texto }));
    await a.receber(partida, eventos[1]!);
    expect(avisos).toHaveLength(1);
  });
});

describe("o fim da partida", () => {
  test("um aviso só, com o resultado", async () => {
    const { a, avisos } = await avisador();
    await a.receber(partida, fim);
    await a.receber(partida, fim);
    expect(avisos).toEqual([{ id: "p1:fim", partida: "p1", titulo: "A partida acabou", corpo: "Você venceu." }]);
  });
  test.each([
    [{ terminou: true, vencedores: [1] }, "Você perdeu."],
    [{ terminou: true, vencedores: [] }, "Empate."],
  ] as const)("%j vira %s", async (situacao, corpo) => {
    const { a, avisos } = await avisador();
    await a.receber(partida, { ...fim, situacao: { ...situacao, vencedores: [...situacao.vencedores] } });
    expect(avisos[0]!.corpo).toBe(corpo);
  });
});
