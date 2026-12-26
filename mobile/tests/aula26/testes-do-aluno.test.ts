// Aula 26: os seus testes. Este arquivo roda o Jest em mobile/testes/ e confere três coisas:
// 1. com o seu app: tudo tem de passar;
// 2. a cobertura de TelaDaPartida.tsx e de truco/marcador.ts tem de chegar a 80% das linhas e dos caminhos;
// 3. com nove versões quebradas do app (pasta quebrados/): em cada uma, algum teste seu tem de falhar.
import { beforeAll, describe, expect, test } from "@jest/globals";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { QUEBRADOS } from "./quebrados/lista.ts";

const MOBILE = resolve(__dirname, "../..");
const PASTA = join(MOBILE, "testes");
const ARQUIVOS = ["src/TelaDaPartida.tsx", "src/truco/marcador.ts"];
const MINIMO = 80;
const SEUS = "<rootDir>/testes/**/*.test.{ts,tsx}";

function jest(...args: string[]) {
  return spawnSync(process.execPath, [join(MOBILE, "node_modules/jest/bin/jest.js"), "--ci", ...args],
    { cwd: MOBILE, encoding: "utf8", timeout: 280_000, maxBuffer: 64 * 1024 * 1024 });
}

const seus = existsSync(PASTA) ? readdirSync(PASTA).filter(f => /\.test\.tsx?$/.test(f)) : [];
let passaram = false;
let saida = "";
let resumo: Record<string, { lines: { pct: number }; branches: { pct: number } }> = {};

beforeAll(() => {
  if (seus.length === 0) return;
  const pasta = mkdtempSync(join(tmpdir(), "cobertura-"));
  const r = jest("--silent", "--testMatch", SEUS, "--coverage", "--coverageReporters", "json-summary",
    "--coverageDirectory", pasta, ...ARQUIVOS.flatMap(a => ["--collectCoverageFrom", a]));
  passaram = r.status === 0;
  saida = r.stderr || r.stdout;
  if (passaram) resumo = JSON.parse(readFileSync(join(pasta, "coverage-summary.json"), "utf8")) as typeof resumo;
}, 300_000);

describe("os testes que você escreveu", () => {
  test("existem em mobile/testes/ e passam no seu app", () => {
    expect(["arquivos de teste em mobile/testes/", seus.length > 0]).toEqual(["arquivos de teste em mobile/testes/", true]);
    if (!passaram) throw new Error("Os seus testes não passaram:\n" + saida.slice(-3000));
  });

  test.each(ARQUIVOS)(`cobrem ${MINIMO}%% das linhas e dos caminhos de %s`, arquivo => {
    const chave = Object.keys(resumo).find(k => k.replace(/\\/g, "/").endsWith(arquivo));
    expect([arquivo, chave !== undefined]).toEqual([arquivo, true]);
    const { lines, branches } = resumo[chave!]!;
    expect([arquivo, "linhas", lines.pct >= MINIMO]).toEqual([arquivo, "linhas", true]);
    expect([arquivo, "caminhos", branches.pct >= MINIMO]).toEqual([arquivo, "caminhos", true]);
  });
});

describe("os seus testes percebem o app que", () => {
  let conta: Record<string, { falhas: string[]; erros: string[] }> = {};

  beforeAll(() => {
    if (!passaram) return;                       // se o app certo não passa, o quebrado não diz nada
    const pasta = mkdtempSync(join(tmpdir(), "quebrados-"));
    const config = join(pasta, "jest.json"), arquivo = join(pasta, "conta.json");
    const base = JSON.parse(readFileSync(join(MOBILE, "package.json"), "utf8")) as { jest: Record<string, unknown> };
    const { testTimeout, ...projeto } = base.jest;
    writeFileSync(config, JSON.stringify({
      rootDir: MOBILE, testTimeout,
      projects: QUEBRADOS.map(q => ({ ...projeto, rootDir: MOBILE, displayName: q.nome, testMatch: [SEUS],
        moduleNameMapper: { [q.troca]: `<rootDir>/tests/aula26/quebrados/${q.nome}` } })),
      reporters: [["<rootDir>/tests/aula26/quebrados/relator.cjs", { arquivo }]],
    }));
    const r = jest("--config", config);
    if (!existsSync(arquivo)) throw new Error("O Jest não rodou as versões quebradas:\n" + (r.stderr || r.stdout).slice(-3000));
    conta = JSON.parse(readFileSync(arquivo, "utf8")) as typeof conta;
    if (process.env.CONTA) writeFileSync(process.env.CONTA, JSON.stringify(conta, null, 1));
  }, 300_000);

  test.each(QUEBRADOS)("$defeito", ({ nome, defeito }) => {
    if (!passaram) throw new Error("Primeiro, os seus testes precisam passar no seu app.");
    if ((conta[nome]?.falhas.length ?? 0) === 0)
      throw new Error(`Nenhum teste seu falhou num app que ${defeito}.\nVeja tests/aula26/quebrados/${nome}.\n${conta[nome]?.erros.join("\n") ?? ""}`);
  });
});
