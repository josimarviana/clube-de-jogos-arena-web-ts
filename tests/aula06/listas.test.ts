// Aula 6: funções, genéricos e módulos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { agruparPorJogo, paginar, primeiro } from "../../app/src/listas.ts";
import type { Jogo } from "../../contracts/arena.ts";

const partidas: { id: string; jogo: Jogo }[] = [
  { id: "1", jogo: "damas" }, { id: "2", jogo: "xadrez" }, { id: "3", jogo: "damas" }, { id: "4", jogo: "baralho" },
];

test("agrupa as partidas por jogo, na ordem em que vieram", () => {
  const g = agruparPorJogo(partidas);
  assert.deepEqual(g.damas.map(p => p.id), ["1", "3"]);
  assert.deepEqual(g.xadrez.map(p => p.id), ["2"]);
  assert.deepEqual(g.baralho.map(p => p.id), ["4"]);
});

test("todo jogo aparece no grupo, mesmo sem partidas", () => {
  assert.deepEqual(agruparPorJogo([]), { damas: [], xadrez: [], baralho: [] });
});

test("o agrupamento não estraga a lista original", () => {
  const copia = structuredClone(partidas);
  agruparPorJogo(partidas);
  assert.deepEqual(partidas, copia);
});

test("o genérico guarda o tipo de cada item", () => {
  const g = agruparPorJogo([{ jogo: "xadrez" as const, elo: 1500 }]);
  const elo: number = g.xadrez[0]!.elo;   // se o tipo se perdesse, isto não compilaria
  assert.equal(elo, 1500);
});

test("pagina a lista", () => {
  const nums = Array.from({ length: 45 }, (_, i) => i);
  assert.deepEqual(paginar(nums, 0, 20), nums.slice(0, 20));
  assert.deepEqual(paginar(nums, 2, 20), [40, 41, 42, 43, 44]);
  assert.deepEqual(paginar(nums, 3, 20), []);
});

test("página ou tamanho inválidos dão erro", () => {
  assert.throws(() => paginar([1, 2], -1, 20));
  assert.throws(() => paginar([1, 2], 0, 0));
  assert.throws(() => paginar([1, 2], 0.5, 20));
});

test("acha o primeiro que passa no teste", () => {
  assert.equal(primeiro(partidas, p => p.jogo === "damas")?.id, "1");
  assert.equal(primeiro(partidas, p => p.id === "9"), undefined);
});
