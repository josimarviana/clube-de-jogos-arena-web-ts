// Abre pagina/index.html (e o estilo.css) num DOM de teste, sem navegador.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

export const PASTA_DA_PAGINA = fileURLToPath(new URL("../../pagina/", import.meta.url));

export function abrirPagina(): Document {
  const html = readFileSync(PASTA_DA_PAGINA + "index.html", "utf8");
  return new JSDOM(html).window.document;
}

export function lerEstilo(): string {
  return readFileSync(PASTA_DA_PAGINA + "estilo.css", "utf8");
}
