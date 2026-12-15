// Aula 1: HTML semântico. A página do clube com estrutura de verdade, não um monte de <div>.
import { test } from "node:test";
import assert from "node:assert/strict";
import { abrirPagina } from "../apoio/pagina.ts";

const doc = abrirPagina();

test("a página diz que está em português do Brasil", () => {
  assert.equal(doc.documentElement.getAttribute("lang"), "pt-BR");
});

test("o título da aba fala do clube", () => {
  assert.match(doc.title, /Clube de Jogos/);
});

test("tem um h1 só, com o nome do clube", () => {
  const h1 = doc.querySelectorAll("h1");
  assert.equal(h1.length, 1, "a página tem " + h1.length + " h1");
  assert.match(h1[0]!.textContent ?? "", /Clube de Jogos/);
});

test("tem header, nav, main e footer", () => {
  for (const marca of ["header", "nav", "main", "footer"]) {
    assert.ok(doc.querySelector(marca), "falta o <" + marca + ">");
  }
});

test("o menu leva a seções que existem na página", () => {
  const links = [...doc.querySelectorAll("nav a")];
  assert.ok(links.length >= 3, "o menu tem " + links.length + " links; escreva pelo menos 3");
  for (const a of links) {
    const alvo = a.getAttribute("href") ?? "";
    assert.match(alvo, /^#/, "o link " + alvo + " deve apontar para uma seção da página (#...)");
    assert.ok(doc.getElementById(alvo.slice(1)), "nenhum elemento tem id=\"" + alvo.slice(1) + "\"");
  }
});

test("cada seção do main tem um h2", () => {
  const secoes = [...doc.querySelectorAll("main section")];
  assert.ok(secoes.length >= 3, "o main tem " + secoes.length + " seções; escreva pelo menos 3");
  for (const s of secoes) assert.ok(s.querySelector("h2"), "a seção " + (s.id || "sem id") + " não tem h2");
});

test("as regras da casa são uma lista", () => {
  const regras = doc.getElementById("regras");
  assert.ok(regras, "falta a seção id=\"regras\"");
  const itens = regras.querySelectorAll("ol > li, ul > li");
  assert.ok(itens.length >= 3, "a lista de regras tem " + itens.length + " itens; escreva pelo menos 3");
});

test("a agenda é uma tabela com legenda e cabeçalho", () => {
  const tabela = doc.querySelector("#agenda table");
  assert.ok(tabela, "falta uma <table> dentro da seção id=\"agenda\"");
  assert.ok(tabela.querySelector("caption"), "a tabela precisa de <caption>");
  const cabecalhos = tabela.querySelectorAll("thead th");
  assert.ok(cabecalhos.length >= 2, "o <thead> precisa de pelo menos 2 <th>");
  for (const th of cabecalhos) assert.equal(th.getAttribute("scope"), "col", "use scope=\"col\" nos <th> do cabeçalho");
  assert.ok(tabela.querySelectorAll("tbody tr").length >= 3, "a agenda precisa de pelo menos 3 linhas");
});

test("toda imagem tem texto alternativo", () => {
  for (const img of doc.querySelectorAll("img")) {
    assert.ok(img.hasAttribute("alt"), "a imagem " + img.getAttribute("src") + " está sem alt");
  }
});

test("a página não usa div no lugar das marcas certas", () => {
  assert.ok(doc.querySelectorAll("div").length <= 2, "use as marcas semânticas no lugar de <div>");
});
