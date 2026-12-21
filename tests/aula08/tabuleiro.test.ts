// Aula 8: o DOM e os eventos. O tabuleiro de damas em SVG, jogável com cliques.
import { describe, expect, it, vi } from "vitest";
import { casaDe, desenharTabuleiro } from "../../app/src/tabuleiro/desenhar.ts";
import type { EstadoDamas } from "../../contracts/arena.ts";
import { exemplos } from "../apoio/exemplos.ts";

const inicial = exemplos("EstadoDamas-01")[0]!.valor as EstadoDamas;

function novoSvg(): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  document.body.replaceChildren(svg);
  return svg;
}
const clicar = (el: Element | null) => el!.dispatchEvent(new MouseEvent("click", { bubbles: true }));

describe("a numeração das casas", () => {
  it("segue o livro 1: a linha 0 é das pretas, quatro casas por linha", () => {
    expect(casaDe(0, 1)).toBe(1);
    expect(casaDe(0, 7)).toBe(4);
    expect(casaDe(1, 0)).toBe(5);
    expect(casaDe(5, 6)).toBe(24);
    expect(casaDe(7, 6)).toBe(32);
  });
  it("casa clara não tem número", () => {
    expect(casaDe(0, 0)).toBeNull();
    expect(casaDe(7, 7)).toBeNull();
  });
});

describe("o desenho", () => {
  it("tem 32 casas escuras numeradas, só as escuras", () => {
    const svg = novoSvg();
    desenharTabuleiro(svg, inicial, () => {});
    const casas = [...svg.querySelectorAll("rect[data-casa]")].map(r => Number(r.getAttribute("data-casa")));
    expect(casas.sort((a, b) => a - b)).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));
  });
  it("põe 12 peças de cada cor nas casas certas", () => {
    const svg = novoSvg();
    desenharTabuleiro(svg, inicial, () => {});
    const pecas = (tipo: string) => [...svg.querySelectorAll(`[data-peca="${tipo}"]`)].map(p => Number(p.getAttribute("data-casa")));
    expect(pecas("p").sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
    expect(pecas("b").sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => i + 21));
  });
  it("desenhar de novo não duplica nada", () => {
    const svg = novoSvg();
    desenharTabuleiro(svg, inicial, () => {});
    desenharTabuleiro(svg, inicial, () => {});
    expect(svg.querySelectorAll("rect[data-casa]")).toHaveLength(32);
    expect(svg.querySelectorAll("[data-peca]")).toHaveLength(24);
  });
  it("mostra as damas", () => {
    const comDama: EstadoDamas = { ...inicial, tabuleiro: ["........", "B.......", "........", "........", "........", "........", "........", "P......."] };
    const svg = novoSvg();
    desenharTabuleiro(svg, comDama, () => {});
    expect(svg.querySelector('[data-peca="B"]')?.getAttribute("data-casa")).toBe("5");
    expect(svg.querySelector('[data-peca="P"]')?.getAttribute("data-casa")).toBe("29");
  });
});

describe("os cliques", () => {
  it("clicar na peça de 22 e depois na casa 18 faz o lance 22-18", () => {
    const svg = novoSvg();
    const aoLance = vi.fn();
    desenharTabuleiro(svg, inicial, aoLance);
    clicar(svg.querySelector('[data-peca][data-casa="22"]'));
    clicar(svg.querySelector('rect[data-casa="18"]'));
    expect(aoLance).toHaveBeenCalledTimes(1);
    expect(aoLance).toHaveBeenCalledWith(expect.objectContaining({ jogo: "damas", de: 22, para: 18 }));
  });
  it("a peça escolhida fica marcada", () => {
    const svg = novoSvg();
    desenharTabuleiro(svg, inicial, () => {});
    clicar(svg.querySelector('[data-peca][data-casa="22"]'));
    expect(svg.querySelector('[data-casa="22"][aria-pressed="true"], [data-casa="22"][data-escolhida]')).not.toBeNull();
  });
  it("clicar numa casa vazia sem ter escolhido peça não faz nada", () => {
    const svg = novoSvg();
    const aoLance = vi.fn();
    desenharTabuleiro(svg, inicial, aoLance);
    clicar(svg.querySelector('rect[data-casa="18"]'));
    expect(aoLance).not.toHaveBeenCalled();
  });
  it("não deixa escolher a peça do adversário", () => {
    const svg = novoSvg();
    const aoLance = vi.fn();
    desenharTabuleiro(svg, inicial, aoLance);
    clicar(svg.querySelector('[data-peca][data-casa="9"]'));
    clicar(svg.querySelector('rect[data-casa="13"]'));
    expect(aoLance).not.toHaveBeenCalled();
  });
  it("clicar em outra peça sua troca a escolha", () => {
    const svg = novoSvg();
    const aoLance = vi.fn();
    desenharTabuleiro(svg, inicial, aoLance);
    clicar(svg.querySelector('[data-peca][data-casa="22"]'));
    clicar(svg.querySelector('[data-peca][data-casa="23"]'));
    clicar(svg.querySelector('rect[data-casa="19"]'));
    expect(aoLance).toHaveBeenCalledWith(expect.objectContaining({ de: 23, para: 19 }));
  });
});

const tecla = (el: Element | null, key: string) => el!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

describe("o teclado (a aula 3 vale também para o tabuleiro)", () => {
  it("o tabuleiro é um grupo com nome, e não uma imagem", () => {
    const svg = novoSvg();
    desenharTabuleiro(svg, inicial, () => {});
    expect(svg.getAttribute("role")).toBe("group");
    expect(svg.getAttribute("aria-label")).toBe("Tabuleiro");
  });
  it("as suas peças e as casas vazias recebem o foco; as do adversário, não", () => {
    const svg = novoSvg();
    desenharTabuleiro(svg, inicial, () => {});
    expect(svg.querySelector('[data-peca][data-casa="22"]')?.getAttribute("tabindex")).toBe("0");
    expect(svg.querySelector('rect[data-casa="18"]')?.getAttribute("tabindex")).toBe("0");
    expect(svg.querySelector('[data-peca][data-casa="9"]')?.hasAttribute("tabindex")).toBe(false);
    expect(svg.querySelectorAll('[tabindex="0"]')).toHaveLength(12 + 8);
  });
  it("cada parte que recebe o foco diz o que é", () => {
    const svg = novoSvg();
    desenharTabuleiro(svg, inicial, () => {});
    expect(svg.querySelector('[data-peca][data-casa="22"]')?.getAttribute("aria-label")).toBe("peça branca na casa 22");
    expect(svg.querySelector('rect[data-casa="18"]')?.getAttribute("aria-label")).toBe("casa 18, vazia");
  });
  it("Enter na peça de 22 e espaço na casa 18 fazem o lance 22-18", () => {
    const svg = novoSvg();
    const aoLance = vi.fn();
    desenharTabuleiro(svg, inicial, aoLance);
    tecla(svg.querySelector('[data-peca][data-casa="22"]'), "Enter");
    tecla(svg.querySelector('rect[data-casa="18"]'), " ");
    expect(aoLance).toHaveBeenCalledWith(expect.objectContaining({ jogo: "damas", de: 22, para: 18 }));
  });
  it("outras teclas não fazem nada", () => {
    const svg = novoSvg();
    const aoLance = vi.fn();
    desenharTabuleiro(svg, inicial, aoLance);
    tecla(svg.querySelector('[data-peca][data-casa="22"]'), "a");
    tecla(svg.querySelector('rect[data-casa="18"]'), "Enter");
    expect(aoLance).not.toHaveBeenCalled();
  });
});
