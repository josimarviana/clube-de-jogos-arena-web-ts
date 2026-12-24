// Aula 18: o projeto integrador. Uma partida inteira contra um servidor de mentira:
// os lances vêm de uma partida de verdade, julgada pelo juiz Java de referência.
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { PaginaDaPartida } from "../../app/src/paginas/PaginaDaPartida.tsx";
import type { EstadoDamas, LanceDamas, Situacao } from "../../contracts/arena.ts";
import type { Evento, Partida } from "../../contracts/api.ts";
import { lerFixture } from "../apoio/exemplos.ts";

interface Roteiro { inicial: EstadoDamas; lances: { assento: number; lance: LanceDamas; depois: EstadoDamas }[]; fim: Situacao }
const roteiro = lerFixture<Roteiro>("damas-partida-curta.json");

/** O servidor de mentira: segue o roteiro e confere cada lance que a página manda. */
function servidor() {
  let feitos = 0;
  let situacao: Situacao = { terminou: false, vencedores: [] };
  let aoEvento: ((e: Evento) => void) | null = null;
  let parado = false;
  const estado = () => (feitos === 0 ? roteiro.inicial : roteiro.lances[feitos - 1]!.depois);
  const partida = (): Partida => ({
    id: "p1", jogo: "damas", numero: feitos, estado: estado(), situacao, meuAssento: 0,
    assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }],
  });
  const evento = (e: Evento) => aoEvento?.(e);
  const cliente = {
    partida: vi.fn(async (id: string) => { expect(id).toBe("p1"); return partida(); }),
    jogar: vi.fn(async (id: string, envio: { numero: number; lance: LanceDamas }) => {
      const esperado = roteiro.lances[feitos]!;
      expect(esperado.assento, "a página jogou fora da vez").toBe(0);
      expect(envio.numero, "o próximo lance é o " + (feitos + 1)).toBe(feitos + 1);
      expect({ de: envio.lance.de, para: envio.lance.para }).toEqual({ de: esperado.lance.de, para: esperado.lance.para });
      feitos++;
      const registrado: Evento = { tipo: "lance", partida: id, numero: feitos, lance: { numero: feitos, assento: 0, lance: esperado.lance, em: "" } };
      queueMicrotask(() => evento(registrado));
      return registrado;
    }),
  };
  const acompanhar = vi.fn((id: string, f: (e: Evento) => void) => { aoEvento = f; return () => { parado = true; aoEvento = null; }; });
  /** O adversário joga o próximo lance do roteiro. */
  const adversarioJoga = () => {
    const l = roteiro.lances[feitos]!;
    expect(l.assento).toBe(1);
    feitos++;
    evento({ tipo: "lance", partida: "p1", numero: feitos, lance: { numero: feitos, assento: 1, lance: l.lance, em: "" } });
  };
  const terminar = () => {
    situacao = roteiro.fim;
    evento({ tipo: "fim", partida: "p1", numero: feitos + 1, situacao });
  };
  return { cliente, acompanhar, adversarioJoga, terminar, feitos: () => feitos, parado: () => parado };
}

const casa = (svg: Element, n: number, peca: boolean) =>
  svg.querySelector(peca ? `[data-peca][data-casa="${n}"]` : `rect[data-casa="${n}"]`)!;
const clicar = (el: Element) => el.dispatchEvent(new MouseEvent("click", { bubbles: true }));

describe("a página da partida", () => {
  it("joga a partida inteira do roteiro, de ponta a ponta", async () => {
    const s = servidor();
    const { unmount } = render(<PaginaDaPartida id="p1" cliente={s.cliente} acompanhar={s.acompanhar} />);
    const svg = await screen.findByLabelText("Tabuleiro");
    await waitFor(() => expect(svg.querySelectorAll("[data-peca]")).toHaveLength(24));
    expect(screen.getByRole("status")).toHaveTextContent("Sua vez");

    for (const passo of roteiro.lances) {
      const antes = s.feitos();
      if (passo.assento === 0) {
        await act(async () => {
          clicar(casa(svg, passo.lance.de, true));
          clicar(casa(svg, passo.lance.para, false));
        });
      } else {
        await act(async () => s.adversarioJoga());
      }
      await waitFor(() => expect(screen.getAllByRole("listitem", { hidden: false }).filter(li => li.closest('[aria-label="Lances"]'))).toHaveLength(antes + 1));
      // o tabuleiro mostra a posição do juiz depois do lance
      await waitFor(() => {
        const pecas = [...svg.querySelectorAll("[data-peca]")].map(p => (p.getAttribute("data-peca") ?? "") + (p.getAttribute("data-casa") ?? "")).sort();
        const esperadas: string[] = [];
        passo.depois.tabuleiro.forEach((linha, r) => [...linha].forEach((ch, c) => {
          if (ch !== ".") esperadas.push(ch + (r * 4 + Math.floor(c / 2) + 1));
        }));
        expect(pecas).toEqual(esperadas.sort());
      });
      const vez = passo.depois.vez === 0 ? "Sua vez" : "Vez do adversário";
      expect(screen.getByRole("status")).toHaveTextContent(vez);
    }

    const textos = screen.getAllByRole("listitem").filter(li => li.closest('[aria-label="Lances"]')).map(li => li.textContent);
    expect(textos).toEqual(roteiro.lances.map(l => l.lance.texto));

    await act(async () => s.terminar());
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Você venceu"));
    unmount();
    expect(s.parado()).toBe(true);
  });

  it("na vez do adversário, clicar não manda lance", async () => {
    const s = servidor();
    render(<PaginaDaPartida id="p1" cliente={s.cliente} acompanhar={s.acompanhar} />);
    const svg = await screen.findByLabelText("Tabuleiro");
    await waitFor(() => expect(svg.querySelectorAll("[data-peca]")).toHaveLength(24));
    const primeiro = roteiro.lances[0]!.lance;
    await act(async () => { clicar(casa(svg, primeiro.de, true)); clicar(casa(svg, primeiro.para, false)); });
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Vez do adversário"));
    const segundo = roteiro.lances[2]!.lance;
    await act(async () => { clicar(casa(svg, segundo.de, true)); clicar(casa(svg, segundo.para, false)); });
    expect(s.cliente.jogar).toHaveBeenCalledTimes(1);
  });
});
