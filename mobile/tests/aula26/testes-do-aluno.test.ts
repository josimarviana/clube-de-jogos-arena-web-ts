// Aula 26: os seus testes. Este teste roda o Jest nos arquivos de mobile/testes/ e confere a cobertura:
// pelo menos 80% das linhas e dos caminhos (branches) de TelaDaPartida.tsx e de truco/marcador.ts.
import { describe, expect, test } from "@jest/globals";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const MOBILE = resolve(__dirname, "../..");
const PASTA = join(MOBILE, "testes");
const ARQUIVOS = ["src/TelaDaPartida.tsx", "src/truco/marcador.ts"];
const MINIMO = 80;

describe("os testes que você escreveu", () => {
  test("existem em mobile/testes/, passam todos e cobrem a tela e o marcador", () => {
    const seus = existsSync(PASTA) ? readdirSync(PASTA).filter(f => /\.test\.tsx?$/.test(f)) : [];
    expect(["arquivos de teste em mobile/testes/", seus.length > 0]).toEqual(["arquivos de teste em mobile/testes/", true]);

    const saida = mkdtempSync(join(tmpdir(), "cobertura-"));
    const r = spawnSync(process.execPath, [
      join(MOBILE, "node_modules/jest/bin/jest.js"),
      "--ci", "--silent", "--testMatch", "<rootDir>/testes/**/*.test.{ts,tsx}",
      "--coverage", "--coverageReporters", "json-summary", "--coverageDirectory", saida,
      ...ARQUIVOS.flatMap(a => ["--collectCoverageFrom", a]),
    ], { cwd: MOBILE, encoding: "utf8", timeout: 240_000 });
    if (r.status !== 0) throw new Error("Os seus testes não passaram:\n" + (r.stderr || r.stdout).slice(-3000));

    const resumo = JSON.parse(readFileSync(join(saida, "coverage-summary.json"), "utf8")) as
      Record<string, { lines: { pct: number }; branches: { pct: number } }>;
    for (const arquivo of ARQUIVOS) {
      const chave = Object.keys(resumo).find(k => k.replace(/\\/g, "/").endsWith(arquivo));
      expect([arquivo, chave !== undefined]).toEqual([arquivo, true]);
      const { lines, branches } = resumo[chave!]!;
      expect([arquivo, "linhas", lines.pct >= MINIMO]).toEqual([arquivo, "linhas", true]);
      expect([arquivo, "caminhos", branches.pct >= MINIMO]).toEqual([arquivo, "caminhos", true]);
    }
  });
});
