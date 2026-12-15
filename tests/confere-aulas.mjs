// Roda os testes aula por aula e mostra um quadro. As aulas listadas em aulas-feitas.txt
// (ou todas, com --todas) têm de passar; as outras só aparecem no quadro.
// Uso: node tests/confere-aulas.mjs [--todas] [01 02 ...]
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("../", import.meta.url));
const AULAS = Array.from({ length: 28 }, (_, i) => String(i + 1).padStart(2, "0"));
const args = process.argv.slice(2);
const escolhidas = args.filter(a => /^\d\d$/.test(a));
const feitas = new Set(args.includes("--todas") ? AULAS
  : readFileSync(RAIZ + "aulas-feitas.txt", "utf8").split("\n").map(l => l.trim()).filter(l => /^\d\d$/.test(l)));

function rodar(aula) {
  const n = Number(aula);
  if (n <= 7) {
    const r = spawnSync(process.execPath, ["--test", "--test-reporter=tap", `tests/aula${aula}/*.test.ts`], { cwd: RAIZ, encoding: "utf8" });
    const conta = (nome) => Number((r.stdout.match(new RegExp(`^# ${nome} (\\d+)`, "m")) ?? [])[1] ?? 0);
    return { ok: r.status === 0, pulados: conta("skipped"), saida: r.stdout + r.stderr };
  }
  // Da aula 8 em diante: Vitest se houver tests/aulaNN, Jest do app se houver mobile/tests/aulaNN; as duas partes têm de passar.
  const partes = [];
  if (existsSync(RAIZ + `tests/aula${aula}`)) {
    const r = spawnSync(process.execPath, [RAIZ + "node_modules/vitest/vitest.mjs", "run", `tests/aula${aula}`], { cwd: RAIZ, encoding: "utf8", env: { ...process.env, FORCE_COLOR: "0" } });
    partes.push({ ok: r.status === 0, saida: r.stdout + r.stderr });
  }
  if (existsSync(RAIZ + `mobile/tests/aula${aula}`)) {
    if (!existsSync(RAIZ + "mobile/node_modules")) partes.push({ ok: false, saida: "Instale o app primeiro: cd mobile && npm ci" });
    else {
      const r = spawnSync(process.execPath, [RAIZ + "mobile/node_modules/jest/bin/jest.js", `tests/aula${aula}`], { cwd: RAIZ + "mobile", encoding: "utf8" });
      partes.push({ ok: r.status === 0, saida: r.stdout + r.stderr });
    }
  }
  if (partes.length === 0) return { ok: false, pulados: 0, saida: `Não achei os testes da aula ${aula}.` };
  return { ok: partes.every(p => p.ok), pulados: 0, saida: partes.map(p => p.saida).join("\n") };
}

let falhou = false;
const linhas = [];
for (const aula of escolhidas.length ? escolhidas : AULAS) {
  const exigida = feitas.has(aula);
  const r = rodar(aula);
  let situacao = r.ok ? "passou" : "falhou";
  if (r.ok && r.pulados > 0) situacao = `passou, ${r.pulados} pulado(s) sem navegador`;
  const ruim = exigida && (!r.ok || (r.pulados > 0 && process.env.CI));
  if (ruim) { falhou = true; console.log(`\n----- aula ${aula} -----\n${r.saida.slice(-4000)}`); }
  linhas.push(`aula ${aula}  ${exigida ? "exigida " : "        "}  ${situacao}${ruim ? "  <-- precisa passar" : ""}`);
}
console.log("\n" + linhas.join("\n"));
console.log(falhou ? "\nAlguma aula exigida não passou." : `\n${feitas.size} aula(s) exigida(s), todas em dia.`);
process.exit(falhou ? 1 : 0);
