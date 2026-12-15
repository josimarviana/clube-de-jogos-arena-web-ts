// Aula 4: do JavaScript ao TypeScript. O placar que somava "3" + 1 e dava "31".
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { pontosDoTexto, somar } from "../../app/src/placar.ts";

test("soma os pontos da rodada", () => {
  assert.equal(somar([3, 1]), 4);
  assert.equal(somar([10, 0, 5, 2]), 17);
});

test("rodada sem pontos dá zero", () => {
  assert.equal(somar([]), 0);
});

test("lê os pontos digitados, com espaços em volta", () => {
  assert.equal(pontosDoTexto("3"), 3);
  assert.equal(pontosDoTexto(" 12 "), 12);
  assert.equal(pontosDoTexto("0"), 0);
});

test("recusa o que não é um inteiro de 0 a 99", () => {
  for (const ruim of ["", "três", "3.5", "-1", "100", "3a", "1e2"]) {
    assert.throws(() => pontosDoTexto(ruim), "aceitou \"" + ruim + "\"");
  }
});

test("o texto lido entra na soma sem virar \"31\"", () => {
  assert.equal(somar([pontosDoTexto("3"), 1]), 4);
});

test("o compilador recusa somar texto", () => {
  const tsconfig = fileURLToPath(new URL("./fixtures/tsconfig.json", import.meta.url));
  const tsc = fileURLToPath(new URL("../../node_modules/typescript/bin/tsc", import.meta.url));
  const r = spawnSync(process.execPath, [tsc, "-p", tsconfig], { encoding: "utf8" });
  assert.equal(r.status, 0, "o tsc reclamou:\n" + r.stdout + r.stderr +
    "\n(se apareceu \"Unused '@ts-expect-error'\", somar está aceitando texto: tipe o parâmetro como number[])");
});
