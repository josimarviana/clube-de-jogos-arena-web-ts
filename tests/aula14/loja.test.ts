// Aula 14: o estado da aplicação. Uma loja só: o tabuleiro e o chat nunca discordam.
import { describe, expect, it, vi } from "vitest";
import { criarLoja } from "../../app/src/estado/loja.ts";
import type { Evento, Partida } from "../../contracts/api.ts";

const partida: Partida = {
  id: "p1", jogo: "damas", numero: 0,
  assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }],
  situacao: { terminou: false, vencedores: [] },
  estado: { jogo: "damas", tabuleiro: [], vez: 0 },
};
const lance = (numero: number, texto: string): Evento => ({ tipo: "lance", partida: "p1", numero,
  lance: { numero, assento: (numero - 1) % 2, lance: { jogo: "damas", de: 22, para: 18, texto }, em: "" } });

describe("a loja", () => {
  it("começa com a partida e listas vazias", () => {
    const l = criarLoja(partida);
    expect(l.estado()).toEqual({ partida, lances: [], chat: [] });
  });
  it("um lance soma no número e entra na lista", () => {
    const l = criarLoja(partida);
    l.aplicar(lance(1, "22-18"));
    l.aplicar(lance(2, "11-15"));
    expect(l.estado().partida.numero).toBe(2);
    expect(l.estado().lances).toEqual(["22-18", "11-15"]);
  });
  it("o mesmo evento duas vezes conta uma vez só", () => {
    const l = criarLoja(partida);
    l.aplicar(lance(1, "22-18"));
    l.aplicar(lance(1, "22-18"));
    expect(l.estado().lances).toEqual(["22-18"]);
  });
  it("o chat mostra o apelido de quem escreveu", () => {
    const l = criarLoja(partida);
    l.aplicar({ tipo: "chat", partida: "p1", numero: 1, assento: 1, texto: "boa partida!" });
    expect(l.estado().chat).toEqual([{ de: "beto", texto: "boa partida!" }]);
  });
  it("no fim, o tabuleiro e o chat concordam", () => {
    const l = criarLoja(partida);
    l.aplicar(lance(1, "22-18"));
    l.aplicar({ tipo: "fim", partida: "p1", numero: 2, situacao: { terminou: true, vencedores: [0], motivo: "abandono" } });
    expect(l.estado().partida.situacao).toEqual({ terminou: true, vencedores: [0], motivo: "abandono" });
    expect(l.estado().chat.at(-1)).toEqual({ de: "Arena", texto: "Fim da partida." });
  });
  it("depois do fim, lance não entra", () => {
    const l = criarLoja(partida);
    l.aplicar({ tipo: "fim", partida: "p1", numero: 1, situacao: { terminou: true, vencedores: [], motivo: "acordo" } });
    l.aplicar(lance(2, "22-18"));
    expect(l.estado().lances).toEqual([]);
    expect(l.estado().partida.numero).toBe(0);
  });
  it("não mexe na partida inicial", () => {
    const copia = structuredClone(partida);
    const l = criarLoja(partida);
    l.aplicar(lance(1, "22-18"));
    expect(partida).toEqual(copia);
  });
  it("estado novo a cada mudança, o mesmo quando nada muda", () => {
    const l = criarLoja(partida);
    const antes = l.estado();
    expect(l.estado()).toBe(antes);
    l.aplicar(lance(1, "22-18"));
    expect(l.estado()).not.toBe(antes);
  });
  it("avisa quem assinou e para de avisar ao cancelar", () => {
    const l = criarLoja(partida);
    const aviso = vi.fn();
    const cancelar = l.assinar(aviso);
    l.aplicar(lance(1, "22-18"));
    expect(aviso).toHaveBeenCalledWith(l.estado());
    cancelar();
    l.aplicar(lance(2, "11-15"));
    expect(aviso).toHaveBeenCalledTimes(1);
  });
});

describe("a partida que já começou", () => {
  it("começa do último evento que a partida já tem", () => {
    const l = criarLoja({ ...partida, numero: 12, ultimoEvento: 15 });
    l.aplicar(lance(14, "22-18"));
    l.aplicar(lance(15, "11-15"));
    expect(l.estado().partida.numero, "contou de novo o que já estava na partida").toBe(12);
    l.aplicar(lance(16, "24-19"));
    expect(l.estado().partida.numero).toBe(13);
    expect(l.estado().lances).toEqual(["24-19"]);
  });
  it("o número do evento não é o número do lance", () => {
    const l = criarLoja(partida);
    l.aplicar(lance(1, "22-18"));
    l.aplicar({ tipo: "chat", partida: "p1", numero: 2, assento: 0, texto: "oi" });
    l.aplicar(lance(3, "11-15"));
    expect(l.estado().partida.numero).toBe(2);
  });
});

describe("o fim e o chat", () => {
  const fim: Evento = { tipo: "fim", partida: "p1", numero: 1, situacao: { terminou: true, vencedores: [1], motivo: "abandono" } };
  it("o fim que chega de novo não escreve outra linha", () => {
    const l = criarLoja(partida);
    l.aplicar(fim);
    l.aplicar(fim);
    expect(l.estado().chat).toEqual([{ de: "Arena", texto: "Fim da partida." }]);
  });
  it("depois do fim, o chat continua", () => {
    const l = criarLoja(partida);
    l.aplicar(fim);
    l.aplicar({ tipo: "chat", partida: "p1", numero: 2, assento: 0, texto: "revanche?" });
    expect(l.estado().chat.at(-1)).toEqual({ de: "ana", texto: "revanche?" });
  });
});

describe("quem assina a loja", () => {
  it("já encontra o estado novo em estado() quando é avisado", () => {
    const l = criarLoja(partida);
    const vistos: number[] = [];
    l.assinar(() => vistos.push(l.estado().lances.length));
    l.aplicar(lance(1, "22-18"));
    l.aplicar(lance(2, "11-15"));
    expect(vistos).toEqual([1, 2]);
  });
  it("não é avisado quando nada mudou", () => {
    const l = criarLoja(partida);
    l.aplicar(lance(1, "22-18"));
    const aviso = vi.fn();
    l.assinar(aviso);
    l.aplicar(lance(1, "22-18"));
    l.aplicar({ tipo: "relogio", partida: "p1", numero: 2, relogio: { "0": 60_000, "1": 60_000 } });
    expect(aviso).not.toHaveBeenCalled();
  });
  it("cancelar um aviso não cancela o do outro", () => {
    const l = criarLoja(partida);
    const tabuleiro = vi.fn(), chat = vi.fn();
    const cancelar = l.assinar(tabuleiro);
    l.assinar(chat);
    cancelar();
    l.aplicar(lance(1, "22-18"));
    expect(tabuleiro).not.toHaveBeenCalled();
    expect(chat).toHaveBeenCalledTimes(1);
  });
  it("o estado guardado antes da mudança continua como era", () => {
    const l = criarLoja(partida);
    l.aplicar(lance(1, "22-18"));
    const antes = l.estado();
    l.aplicar(lance(2, "11-15"));
    l.aplicar({ tipo: "chat", partida: "p1", numero: 3, assento: 0, texto: "oi" });
    expect(antes.lances).toEqual(["22-18"]);
    expect(antes.chat).toEqual([]);
    expect(antes.partida.numero).toBe(1);
  });
});
