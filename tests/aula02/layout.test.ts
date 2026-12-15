// Aula 2: CSS e layout responsivo. A página cabe num celular de 360 px e lê bem no computador.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { abrirPagina, lerEstilo } from "../apoio/pagina.ts";
import { abrirNoNavegador, fecharNavegador, SEM_NAVEGADOR } from "../apoio/navegador.ts";

after(fecharNavegador);

test("a página avisa o celular sobre a largura da tela", () => {
  const meta = abrirPagina().querySelector('meta[name="viewport"]');
  assert.ok(meta, "falta <meta name=\"viewport\">");
  assert.match(meta.getAttribute("content") ?? "", /width=device-width/);
});

test("a página liga o estilo.css", () => {
  assert.ok(abrirPagina().querySelector('link[rel="stylesheet"][href="estilo.css"]'));
});

test("o estilo tem uma media query e usa flex ou grid", () => {
  const css = lerEstilo();
  assert.match(css, /@media/, "escreva pelo menos uma @media");
  assert.match(css, /display\s*:\s*(flex|grid)/, "monte o layout com flex ou grid");
});

test("num celular de 360 px, nada passa da tela", async (t) => {
  const p = await abrirNoNavegador(360);
  if (!p) return t.skip(SEM_NAVEGADOR);
  const larguraDaPagina = await p.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(larguraDaPagina <= 360, "a página tem " + larguraDaPagina + " px e o celular, 360");
  const tabela = await p.evaluate(() => {
    const t = document.querySelector("#agenda table");
    const caixa = t?.parentElement;
    if (!t || !caixa) return null;
    // Se a caixa rola de lado, conta a borda da caixa; senão, a da própria tabela.
    const rola = ["auto", "scroll"].includes(getComputedStyle(caixa).overflowX);
    return { direita: (rola ? caixa : t).getBoundingClientRect().right };
  });
  assert.ok(tabela && tabela.direita <= 360, "a agenda passa da tela; deixe-a rolar dentro de uma caixa ou empilhe as colunas");
});

test("no computador, o texto não estica de ponta a ponta", async (t) => {
  const p = await abrirNoNavegador(1440);
  if (!p) return t.skip(SEM_NAVEGADOR);
  const largura = await p.evaluate(() => document.querySelector("main")!.getBoundingClientRect().width);
  assert.ok(largura <= 1000, "o main tem " + Math.round(largura) + " px; limite a largura para a leitura");
});

test("no computador, o menu fica numa linha só", async (t) => {
  const p = await abrirNoNavegador(1024);
  if (!p) return t.skip(SEM_NAVEGADOR);
  const alturas = await p.evaluate(() => [...document.querySelectorAll("nav a")].map(a => Math.round(a.getBoundingClientRect().top)));
  assert.equal(new Set(alturas).size, 1, "os links do menu estão em linhas diferentes");
});
