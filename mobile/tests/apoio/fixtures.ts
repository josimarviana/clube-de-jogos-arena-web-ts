// Lê os fixtures que ficam em tests/fixtures, na raiz do repositório (gerados com os juízes da Arena).
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function lerFixture<T>(nome: string): T {
  return JSON.parse(readFileSync(join(__dirname, "..", "..", "..", "tests", "fixtures", nome), "utf8")) as T;
}
