// Aula 5: o contrato em TypeScript. As suas conferências têm de concordar com as oficiais (contracts/arena.ts)
// em todos os exemplos do contrato e em versões estragadas deles.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as oficial from "../../contracts/arena.ts";
import type { Lance } from "../../contracts/arena.ts";
import * as meu from "../../app/src/contrato.ts";
import { exemplos } from "../apoio/exemplos.ts";

const lances = [...exemplos("LanceDamas"), ...exemplos("LanceXadrez"), ...exemplos("JogadaBaralho")];

function estragados(l: Record<string, unknown>): unknown[] {
  const saida: unknown[] = [null, 42, "22-18", [], { ...l, jogo: "domino" }, { ...l, jogo: undefined }];
  for (const campo of Object.keys(l)) {
    if (campo === "texto" || campo === "jogo") continue;
    const sem = { ...l };
    delete sem[campo];
    saida.push(sem);
    saida.push({ ...l, [campo]: "x" }, { ...l, [campo]: -1 }, { ...l, [campo]: 99 }, { ...l, [campo]: null });
  }
  return saida;
}

test("aceita todos os lances de exemplo do contrato", () => {
  for (const { nome, valor } of lances) assert.equal(meu.ehLance(valor), true, nome);
});

test("concorda com o contrato oficial em lances estragados", () => {
  for (const { nome, valor } of lances) {
    for (const ruim of estragados(valor as Record<string, unknown>)) {
      assert.equal(meu.ehLance(ruim), oficial.ehLance(ruim), nome + " estragado: " + JSON.stringify(ruim));
    }
  }
});

test("recusa casa de damas fora de 1 a 32 e casa de xadrez fora do tabuleiro", () => {
  assert.equal(meu.ehLance({ jogo: "damas", de: 0, para: 5 }), false);
  assert.equal(meu.ehLance({ jogo: "damas", de: 22, para: 33 }), false);
  assert.equal(meu.ehLance({ jogo: "damas", de: 22.5, para: 18 }), false);
  assert.equal(meu.ehLance({ jogo: "xadrez", de: "e9", para: "e4" }), false);
  assert.equal(meu.ehLance({ jogo: "xadrez", de: "e7", para: "e8", promocao: "R" }), false);
});

test("descreve os lances como o contrato oficial", () => {
  for (const { nome, valor } of lances) {
    assert.equal(meu.descrever(valor as Lance), oficial.descrever(valor as Lance), nome);
  }
});

test("descreve damas, xadrez e baralho no formato combinado", () => {
  assert.equal(meu.descrever({ jogo: "damas", de: 22, para: 18 }), "22-18");
  assert.equal(meu.descrever({ jogo: "damas", de: 27, para: 9, paradas: [18], captura: true }), "27x18x9");
  assert.equal(meu.descrever({ jogo: "xadrez", de: "e7", para: "e8", promocao: "D" }), "e7e8=D");
  assert.equal(meu.descrever({ jogo: "baralho", tipo: "jogar", cartas: [{ valor: 7, naipe: "copas" }] }), "jogar 7 de copas");
});

test("descrever usa never para cobrir todos os jogos", async () => {
  const { readFile } = await import("node:fs/promises");
  const fonte = await readFile(new URL("../../app/src/contrato.ts", import.meta.url), "utf8");
  assert.match(fonte, /:\s*never\s*=/, "no default do switch, guarde o lance numa variável do tipo never");
});

test("aceita as cartas do contrato e recusa as estragadas", () => {
  const boas = [{ valor: 1, naipe: "copas" }, { valor: 13, naipe: "paus" }, { coringa: true }];
  const ruins = [{ valor: 0, naipe: "copas" }, { valor: 14, naipe: "copas" }, { valor: 7, naipe: "flores" },
    { valor: 7 }, { coringa: false }, { coringa: true, valor: 3 }, null, "7♥"];
  for (const c of boas) assert.equal(meu.ehCarta(c), true, JSON.stringify(c));
  for (const c of ruins) assert.equal(meu.ehCarta(c), oficial.ehCarta(c), JSON.stringify(c));
});

test("um lance de baralho com carta estragada é recusado", () => {
  assert.equal(meu.ehLance({ jogo: "baralho", tipo: "jogar", cartas: [{ valor: 7, naipe: "flores" }] }), false);
  assert.equal(meu.ehLance({ jogo: "baralho", tipo: "Jogar" }), false);
});
