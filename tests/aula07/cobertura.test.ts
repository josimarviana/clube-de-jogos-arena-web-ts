// Aula 7: testes automatizados. Os seus testes em app/testes passam e cobrem 80% do código das aulas 4 a 6.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("../../", import.meta.url));
const ARQUIVOS = ["placar.ts", "contrato.ts", "listas.ts"];

const testesDoAluno = () => existsSync(RAIZ + "app/testes")
  ? readdirSync(RAIZ + "app/testes").filter(n => n.endsWith(".test.ts")) : [];

test("há um arquivo de teste para cada módulo", () => {
  for (const nome of ARQUIVOS) {
    assert.ok(testesDoAluno().includes(nome.replace(".ts", ".test.ts")), "falta app/testes/" + nome.replace(".ts", ".test.ts"));
  }
});

test("os seus testes passam e cobrem pelo menos 80% de cada módulo", () => {
  rmSync(RAIZ + "cobertura", { recursive: true, force: true });
  const vitest = RAIZ + "node_modules/vitest/vitest.mjs";
  const r = spawnSync(process.execPath, [vitest, "run", "--config", "vitest.aluno.config.ts", "--coverage", "--passWithNoTests=false"],
    { cwd: RAIZ, encoding: "utf8", env: { ...process.env, CI: "1" } });
  assert.equal(r.status, 0, "os seus testes falharam:\n" + (r.stdout + r.stderr).slice(-3000));
  const resumo = JSON.parse(readFileSync(RAIZ + "cobertura/coverage-summary.json", "utf8")) as Record<string, { lines: { pct: number }; branches: { pct: number } }>;
  for (const nome of ARQUIVOS) {
    const chave = Object.keys(resumo).find(k => k.replaceAll("\\", "/").endsWith("app/src/" + nome));
    assert.ok(chave, nome + " não aparece na cobertura: nenhum teste o importa");
    const { lines, branches } = resumo[chave];
    assert.ok(lines.pct >= 80, nome + ": " + lines.pct + "% das linhas cobertas; o mínimo é 80%");
    assert.ok(branches.pct >= 80, nome + ": " + branches.pct + "% dos caminhos (if/else) cobertos; o mínimo é 80%");
  }
});

test("os testes conferem alguma coisa (não basta chamar a função)", () => {
  for (const nome of testesDoAluno()) {
    const fonte = readFileSync(RAIZ + "app/testes/" + nome, "utf8");
    const conferencias = (fonte.match(/expect\(/g) ?? []).length;
    assert.ok(conferencias >= 3, nome + " tem " + conferencias + " expect; escreva pelo menos 3");
  }
});
