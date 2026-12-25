// @vitest-environment node
// Aula 18: o site aberto num navegador de verdade, com o Vite servindo o seu código.
// A entrada é sempre a de mentira (ver-clube.tsx), mesmo depois que o main.tsx falar com a Arena, na aula 27.
// Sem navegador na máquina, os testes são pulados; no CI, ele é instalado (npx playwright install chromium).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import type { Browser } from "playwright";
import type { ViteDevServer } from "vite";

const APP = fileURLToPath(new URL("../../app/", import.meta.url));
const SEM = "sem navegador nesta máquina; o CI roda este teste";
let servidor: ViteDevServer | null = null, navegador: Browser | null = null, base = "";

beforeAll(async () => {
  const { chromium } = await import("playwright");
  navegador = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" })).catch(() => null);   // o do Playwright ou o Chrome da máquina
  if (!navegador) return;
  const { createServer } = await import("vite");
  servidor = await createServer({ root: APP, configFile: false, logLevel: "silent", server: { port: 0, host: "127.0.0.1" },
    plugins: [{ name: "clube-de-mentira", transformIndexHtml: { order: "pre", handler: h => h.replace("/src/main.tsx", "/src/paginas/ver-clube.tsx") } }] });
  await servidor.listen();
  base = servidor.resolvedUrls!.local[0]!;
}, 60_000);
afterAll(async () => { await navegador?.close(); await servidor?.close(); });

async function abrir(caminho: string, largura: number) {
  const contexto = await navegador!.newContext({ viewport: { width: largura, height: 900 } });
  const pagina = await contexto.newPage();
  await pagina.goto(base + caminho);
  await pagina.getByRole("heading", { level: 1 }).waitFor();
  return pagina;
}

describe("no navegador de verdade", () => {
  it.for([["partidas/treino", 1024], ["partidas/treino", 360], ["cadastro", 360]] as const)(
    "o axe, agora com as cores: /%s em %i pixels", { timeout: 30_000 }, async ([caminho, largura], ctx) => {
      if (!navegador) return ctx.skip(SEM);
      const p = await abrir(caminho, largura);
      if (caminho === "cadastro") await p.getByRole("button", { name: "Cadastrar" }).click();
      else await p.getByRole("button", { name: "peça branca na casa 24" }).waitFor();
      const { AxeBuilder } = await import("@axe-core/playwright");
      const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(r.violations.map(v => v.id + " (" + v.nodes.length + ")")).toEqual([]);
    });
  it("dá para jogar sem encostar no mouse", { timeout: 30_000 }, async ctx => {
    if (!navegador) return ctx.skip(SEM);
    const p = await abrir("partidas/treino", 1024);
    const teclar = async (nome: RegExp) => {
      for (let i = 0; i < 60; i++) {
        await p.keyboard.press("Tab");
        if (nome.test(await p.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? ""))) break;
      }
      await p.keyboard.press("Enter");
    };
    await p.getByRole("button", { name: "peça branca na casa 24" }).waitFor();
    await teclar(/branca na casa 24$/);
    await teclar(/^casa 20,/);
    await p.getByRole("status").filter({ hasText: /Sua vez\. carla jogou/ }).waitFor();
    expect(await p.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toBe("peça branca na casa 20");
    await p.getByRole("list", { name: "Lances" }).getByRole("listitem").nth(1).waitFor();
  });
});
