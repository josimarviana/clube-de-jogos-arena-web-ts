// Aula 3: acessibilidade. Contraste, rótulos, foco visível e a ordem do teclado.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { abrirPagina, lerEstilo } from "../apoio/pagina.ts";
import { abrirNoNavegador, fecharNavegador, SEM_NAVEGADOR } from "../apoio/navegador.ts";

after(fecharNavegador);
const doc = abrirPagina();

test("o primeiro link da página pula para o conteúdo", () => {
  const primeiro = doc.querySelector("a");
  assert.ok(primeiro, "a página não tem links");
  assert.match(primeiro.textContent ?? "", /pular/i, "o primeiro link deve ser \"Pular para o conteúdo\"");
  assert.equal(primeiro.getAttribute("href"), "#conteudo");
  assert.equal(doc.querySelector("main")?.id, "conteudo", "o <main> precisa de id=\"conteudo\"");
});

test("o menu tem nome para o leitor de tela", () => {
  assert.ok(doc.querySelector("nav")?.getAttribute("aria-label"), "dê um aria-label ao <nav>");
});

test("o formulário de inscrição tem rótulo em todo campo", () => {
  const form = doc.querySelector("#inscricao form");
  assert.ok(form, "falta um <form> na seção id=\"inscricao\"");
  const campos = [...form.querySelectorAll("input, select, textarea")].filter(c => c.getAttribute("type") !== "submit");
  assert.ok(campos.length >= 2, "o formulário precisa de pelo menos 2 campos");
  for (const c of campos) {
    const rotulo: Element | null | "" = c.id && form.querySelector('label[for="' + c.id + '"]');
    assert.ok(rotulo || c.closest("label"), "o campo " + (c.getAttribute("name") ?? "?") + " está sem <label>");
  }
});

test("o foco aparece e não some", () => {
  const css = lerEstilo();
  assert.match(css, /:focus-visible/, "escreva um estilo para :focus-visible");
  assert.doesNotMatch(css, /outline\s*:\s*(none|0)\s*;?\s*}/, "não apague o contorno do foco sem pôr outro no lugar");
});

test("o axe não acha problemas de contraste, rótulo ou estrutura", async (t) => {
  const p = await abrirNoNavegador(1024);
  if (!p) return t.skip(SEM_NAVEGADOR);
  const { AxeBuilder } = await import("@axe-core/playwright");
  const resultado = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const problemas = resultado.violations.map(v => v.id + " (" + v.nodes.length + ")");
  assert.deepEqual(problemas, [], "o axe achou: " + problemas.join(", "));
});

test("com o Tab, o foco segue a ordem da página e chega ao formulário", async (t) => {
  const p = await abrirNoNavegador(1024);
  if (!p) return t.skip(SEM_NAVEGADOR);
  await p.keyboard.press("Tab");
  assert.match(await p.evaluate(() => document.activeElement?.textContent ?? ""), /pular/i, "o primeiro Tab deve ir ao link de pular");
  const ordem: number[] = [];
  for (let i = 0; i < 40; i++) {
    await p.keyboard.press("Tab");
    const topo = await p.evaluate(() => {
      const el = document.activeElement;
      return el && el !== document.body ? el.getBoundingClientRect().top + window.scrollY : -1;
    });
    if (topo < 0) break;
    ordem.push(topo);
    if (await p.evaluate(() => document.activeElement?.closest("#inscricao form") !== null)) break;
  }
  assert.ok(await p.evaluate(() => document.activeElement?.closest("#inscricao form") !== null), "o Tab não chegou ao formulário");
  const fora = ordem.findIndex((y, i) => i > 0 && y < ordem[i - 1]! - 40);
  assert.equal(fora, -1, "o foco voltou para cima no meio do caminho (tabindex positivo?)");
  const visivel = await p.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const s = getComputedStyle(el);
    return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== "none";
  });
  assert.ok(visivel, "o campo com foco não mostra o foco");
});
