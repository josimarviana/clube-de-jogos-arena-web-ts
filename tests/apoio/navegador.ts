// Abre a página num Chromium de verdade (Playwright). Sem navegador instalado, devolve null e o teste
// é pulado; no CI o navegador é instalado. Para instalar na sua máquina: npx playwright install chromium
import { pathToFileURL } from "node:url";
import type { Browser, Page } from "playwright";
import { PASTA_DA_PAGINA } from "./pagina.ts";

let navegador: Browser | null | undefined;

export async function abrirNoNavegador(largura: number, altura = 800): Promise<Page | null> {
  if (navegador === undefined) {
    try {
      const { chromium } = await import("playwright");
      navegador = await chromium.launch();
    } catch {
      navegador = null;
    }
  }
  if (navegador === null) return null;
  // Um contexto por página: o axe precisa dele (browser.newPage não serve).
  const contexto = await navegador.newContext({ viewport: { width: largura, height: altura } });
  const pagina = await contexto.newPage();
  await pagina.goto(pathToFileURL(PASTA_DA_PAGINA + "index.html").href);
  return pagina;
}

export async function fecharNavegador(): Promise<void> {
  if (navegador) await navegador.close();
  navegador = undefined;
}

export const SEM_NAVEGADOR = "sem Chromium nesta máquina (npx playwright install chromium); o CI roda este teste";
