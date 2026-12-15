// Aula 26: a tela da partida num celular pequeno e num grande. O tabuleiro cabe, as casas são iguais, a situação aparece.
import { afterEach, describe, expect, test } from "@jest/globals";
import { Dimensions, StyleSheet } from "react-native";
import { render, screen } from "@testing-library/react-native";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import type { Partida } from "../../../contracts/api.ts";
import { TelaDaPartida } from "../../src/TelaDaPartida.tsx";

const estado: EstadoDamas = { jogo: "damas", vez: 0,
  tabuleiro: [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."] };
const partida: Partida = { id: "p1", jogo: "damas", numero: 0, estado, meuAssento: 0,
  assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }], situacao: { terminou: false, vencedores: [] } };
const cliente = { partida: async () => partida, jogar: async () => { throw new Error("não usado"); } };

type Medida = { width?: unknown; height?: unknown };
const medida = (el: { props: { style?: unknown } }) => (StyleSheet.flatten(el.props.style as never) ?? {}) as Medida;
const original = Dimensions.get("window");
afterEach(() => { Dimensions.set({ window: original, screen: original }); });

describe.each([
  ["celular pequeno", 320, 568],
  ["celular grande", 412, 915],
])("no %s (%i x %i)", (_nome, largura, altura) => {
  test("o tabuleiro cabe na largura, as 32 casas são quadradas e iguais, e a situação aparece", async () => {
    const janela = { width: largura, height: altura, scale: 2, fontScale: 1 };
    Dimensions.set({ window: janela, screen: janela });
    await render(<TelaDaPartida id="p1" cliente={cliente} inicial={partida} />);
    const lados = new Set<number>();
    for (let n = 1; n <= 32; n++) {
      const m = medida(screen.getByTestId("casa-" + n));
      expect(typeof m.width).toBe("number");
      expect(m.width).toBe(m.height);
      lados.add(m.width as number);
    }
    expect(lados.size).toBe(1);
    const lado = [...lados][0]!;
    expect(lado * 8).toBeLessThanOrEqual(largura);
    expect(lado * 8).toBeGreaterThanOrEqual(Math.min(largura, 480) - 40);
    expect(lado).toBeGreaterThanOrEqual(36);
    expect(screen.getByTestId("situacao")).toHaveTextContent("Sua vez");
  });
});
