// Os exemplos de contracts/exemplos e os fixtures de tests/fixtures, lidos por nome.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// fileURLToPath com texto, não com new URL: no Vitest com jsdom, URL é a do jsdom.
const AQUI = dirname(fileURLToPath(import.meta.url));
const EXEMPLOS = join(AQUI, "../../contracts/exemplos");

export function exemplos(prefixo: string): { nome: string; valor: unknown }[] {
  return readdirSync(EXEMPLOS).filter(n => n.startsWith(prefixo)).sort()
    .map(nome => ({ nome, valor: JSON.parse(readFileSync(join(EXEMPLOS, nome), "utf8")) }));
}

export function lerFixture<T>(nome: string): T {
  return JSON.parse(readFileSync(join(AQUI, "../fixtures", nome), "utf8")) as T;
}
