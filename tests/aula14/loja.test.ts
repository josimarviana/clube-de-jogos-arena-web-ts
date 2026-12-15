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
