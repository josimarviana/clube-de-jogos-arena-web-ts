// Aula 10: a mão de cartas com arrastar e soltar.
import { describe, expect, it, vi } from "vitest";
import { desenharMao, nomeDaCarta } from "../../app/src/cartas/mao.ts";
import type { Carta, EstadoBaralho } from "../../contracts/arena.ts";
import maos from "../fixtures/baralho-maos.json" with { type: "json" };
import { exemplos } from "../apoio/exemplos.ts";

const truco = exemplos("EstadoBaralho-01-truco")[0]!.valor as EstadoBaralho;

/** Um DataTransfer de mentira: o jsdom não tem o de verdade. */
function transferencia() {
  const dados = new Map<string, string>();
  return {
    setData: (t: string, v: string) => void dados.set(t, v),
    getData: (t: string) => dados.get(t) ?? "",
    clearData: () => dados.clear(),
    dropEffect: "none", effectAllowed: "all", types: [] as string[], files: [], items: [],
  };
}
function evento(tipo: string, dt: ReturnType<typeof transferencia>) {
  const e = new Event(tipo, { bubbles: true, cancelable: true });
  Object.defineProperty(e, "dataTransfer", { value: dt });
  return e;
}
function arrastar(de: Element, para: Element) {
  const dt = transferencia();
  de.dispatchEvent(evento("dragstart", dt));
  para.dispatchEvent(evento("dragenter", dt));
  para.dispatchEvent(evento("dragover", dt));
  para.dispatchEvent(evento("drop", dt));
  de.dispatchEvent(evento("dragend", dt));
}
function montar(aoJogar = vi.fn()) {
  const raiz = document.createElement("div");
  document.body.replaceChildren(raiz);
  desenharMao(raiz, truco, aoJogar);
  return { raiz, aoJogar };
}

describe("o nome das cartas", () => {
  it("valor-naipe, e coringa", () => {
    expect(nomeDaCarta({ valor: 7, naipe: "copas" })).toBe("7-copas");
    expect(nomeDaCarta({ valor: 1, naipe: "espadas" })).toBe("1-espadas");
    expect(nomeDaCarta({ coringa: true })).toBe("coringa");
  });
});

describe("a mão", () => {
  it("mostra as três cartas do jogador, arrastáveis", () => {
    const { raiz } = montar();
    const cartas = [...raiz.querySelectorAll("[data-carta]")];
    expect(cartas.map(c => c.getAttribute("data-carta"))).toEqual(["4-paus", "7-copas", "1-espadas"]);
    for (const c of cartas) expect(c.getAttribute("draggable")).toBe("true");
  });
  it("as cartas dos outros aparecem viradas, só a quantidade", () => {
    const { raiz } = montar();
    expect(raiz.querySelectorAll("[data-verso]")).toHaveLength(9);
    expect(raiz.textContent).not.toMatch(/ouros.*paus|vira/i);
  });
  it("cada carta tem um nome para o leitor de tela", () => {
    const { raiz } = montar();
    const sete = raiz.querySelector('[data-carta="7-copas"]')!;
    expect(sete.getAttribute("aria-label") ?? sete.textContent).toMatch(/7.*copas/i);
  });
});

describe("arrastar e soltar", () => {
  it("soltar uma carta na mesa joga a carta", () => {
    const { raiz, aoJogar } = montar();
    arrastar(raiz.querySelector('[data-carta="7-copas"]')!, raiz.querySelector("[data-mesa]")!);
    expect(aoJogar).toHaveBeenCalledWith({ jogo: "baralho", tipo: "jogar", cartas: [{ valor: 7, naipe: "copas" }] });
  });
  it("a carta jogada sai da mão", () => {
    const { raiz } = montar();
    arrastar(raiz.querySelector('[data-carta="7-copas"]')!, raiz.querySelector("[data-mesa]")!);
    expect(raiz.querySelector('[data-mesa] [data-carta="7-copas"]') ?? null).not.toBeNull();
    expect([...raiz.querySelectorAll("[data-carta]")].filter(c => !c.closest("[data-mesa]"))).toHaveLength(2);
  });
  it("soltar fora da mesa devolve a carta e não joga nada", () => {
    const { raiz, aoJogar } = montar();
    const carta = raiz.querySelector('[data-carta="4-paus"]')!;
    const dt = transferencia();
    carta.dispatchEvent(evento("dragstart", dt));
    carta.dispatchEvent(evento("dragend", dt));
    expect(aoJogar).not.toHaveBeenCalled();
    expect(raiz.querySelectorAll("[data-carta]")).toHaveLength(3);
  });
  it("a mesa aceita o arraste (o dragover cancela o padrão)", () => {
    const { raiz } = montar();
    const e = evento("dragover", transferencia());
    raiz.querySelector("[data-mesa]")!.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
  });
});

describe("pelo teclado", () => {
  it("a carta é um botão, e clicar nela (Enter ou espaço) também joga a carta", () => {
    const { raiz, aoJogar } = montar();
    const quatro = raiz.querySelector<HTMLElement>('[data-carta="4-paus"]')!;
    expect(quatro.tagName).toBe("BUTTON");
    quatro.click();
    expect(aoJogar).toHaveBeenCalledWith({ jogo: "baralho", tipo: "jogar", cartas: [{ valor: 4, naipe: "paus" }] });
    expect(quatro.closest("[data-mesa]")).not.toBeNull();
  });
  it("a carta que já está na mesa não se joga de novo", () => {
    const { raiz, aoJogar } = montar();
    const sete = raiz.querySelector<HTMLElement>('[data-carta="7-copas"]')!;
    sete.click();
    sete.click();
    arrastar(sete, raiz.querySelector("[data-mesa]")!);
    expect(aoJogar).toHaveBeenCalledTimes(1);
  });
  it("um aviso com aria-live diz a carta jogada", () => {
    const { raiz } = montar();
    raiz.querySelector<HTMLElement>('[data-carta="1-espadas"]')!.click();
    const aviso = raiz.querySelector('[aria-live="polite"]');
    expect(aviso?.textContent).toMatch(/ás de espadas/i);
  });
});

// Extra (entrega 2): partidas de verdade do juiz de baralho, vistas de cada assento.
// O que o juiz mandou para um assento nunca mostra as cartas dos outros, e a tela também não.

type VistaDoJuiz = { estado: EstadoBaralho; maosDeTodos: Carta[][] };
const contar = (nomes: string[]) => nomes.reduce((m, n) => m.set(n, (m.get(n) ?? 0) + 1), new Map<string, number>());
const publicas = (e: EstadoBaralho) => Object.values(e.mesa ?? {}).flat().filter((c): c is Carta => c !== null).map(nomeDaCarta);

describe("a mão vista de cada assento, em partidas do juiz", () => {
  it.each((maos as unknown as VistaDoJuiz[]).map((v, i) => [`${v.estado.variante} #${i + 1} (assento ${v.estado.jogador})`, v] as const))(
    "%s: só as suas cartas aparecem", (_nome, { estado, maosDeTodos }) => {
      const raiz = document.createElement("div");
      desenharMao(raiz, estado, () => {});
      const minhas = estado.mao.map(nomeDaCarta);
      const naMao = [...raiz.querySelectorAll('[aria-label="Sua mão"] [data-carta]')].map(el => el.getAttribute("data-carta")!);
      expect(contar(naMao)).toEqual(contar(minhas));

      const visiveis = new Set([...minhas, ...publicas(estado)]);
      const html = raiz.outerHTML;
      const json = JSON.stringify(estado);
      maosDeTodos.forEach((mao, assento) => {
        if (assento === estado.jogador) return;
        for (const nome of mao.map(nomeDaCarta).filter(n => !visiveis.has(n))) {
          const achou = new RegExp(`(^|[^0-9a-z])${nome}($|[^a-z])`).test(html);
          expect([`assento ${assento}`, nome, achou]).toEqual([`assento ${assento}`, nome, false]);
          const [valor, naipe] = nome.split("-");
          expect([`o juiz mandou ${nome}`, json.includes(`{"valor":${valor},"naipe":"${naipe}"}`)]).toEqual([`o juiz mandou ${nome}`, false]);
        }
      });
      const versos = raiz.querySelectorAll("[data-verso]").length;
      expect(versos).toBe(Object.values(estado.cartasDosOutros).reduce((a, b) => a + b, 0));
    });
});
