// Aula 9: o modo offline. Os seus lances legais têm de ser os mesmos do juiz da Arena
// em 60 posições tiradas de partidas de verdade (geradas com o juiz Java de referência).
import { describe, expect, it } from "vitest";
import { lancesLegais } from "../../app/src/offline/regras.ts";
import type { EstadoDamas, LanceDamas } from "../../contracts/arena.ts";
import { lerFixture } from "../apoio/exemplos.ts";

interface Posicao { estado: EstadoDamas; lancesLegais: LanceDamas[] }
const posicoes = lerFixture<Posicao[]>("damas-posicoes.json");

const chave = (l: LanceDamas) => `${l.de}${l.captura ? "x" : "-"}${(l.paradas ?? []).join("x")}${l.paradas?.length ? "x" : ""}${l.para}`;
const conjunto = (ls: LanceDamas[]) => ls.map(chave).sort();

describe("o começo da partida", () => {
  it("as brancas têm 7 lances", () => {
    const inicial: EstadoDamas = { jogo: "damas", vez: 0, tabuleiro: [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."] };
    expect(conjunto(lancesLegais(inicial))).toEqual(["21-17", "22-17", "22-18", "23-18", "23-19", "24-19", "24-20"]);
  });
});

describe("as posições do juiz", () => {
  it.each(posicoes.map((p, i) => [i + 1, p] as const))("posição %i", (_, p) => {
    expect(conjunto(lancesLegais(p.estado))).toEqual(conjunto(p.lancesLegais));
  });
});

describe("as regras que mais pegam", () => {
  it("quando dá para capturar, só capturas valem", () => {
    const comCaptura = posicoes.find(p => p.lancesLegais.some(l => l.captura))!;
    expect(lancesLegais(comCaptura.estado).every(l => l.captura)).toBe(true);
  });
  it("a captura que leva mais peças vence", () => {
    const multipla = posicoes.find(p => p.lancesLegais.some(l => (l.paradas?.length ?? 0) > 0))!;
    const maior = Math.max(...multipla.lancesLegais.map(l => (l.paradas?.length ?? 0)));
    expect(lancesLegais(multipla.estado).every(l => (l.paradas?.length ?? 0) === maior)).toBe(true);
  });
  it("não muda o estado que recebeu", () => {
    const p = posicoes[0]!;
    const copia = structuredClone(p.estado);
    lancesLegais(p.estado);
    expect(p.estado).toEqual(copia);
  });
});
