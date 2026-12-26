// Aula 26: a tela da partida num celular pequeno e num grande, e o tabuleiro em toda largura entre 280 e 480 pontos.
import { afterEach, describe, expect, test } from "@jest/globals";
import { Dimensions, StyleSheet } from "react-native";
import { render, screen } from "@testing-library/react-native";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import type { Partida } from "../../../contracts/api.ts";
import { TabuleiroNativo } from "../../src/TabuleiroNativo.tsx";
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

test("em toda largura, de 280 a 480 pontos, as oito colunas cabem e sobram menos de 8 pontos", async () => {
  const em = (largura: number) => <TabuleiroNativo estado={estado} largura={largura} aoLance={() => {}} />;
  const tela = await render(em(280));
  const erradas: number[] = [];
  for (let largura = 280; largura <= 480; largura += 0.5) {
    await tela.rerender(em(largura));
    const sobra = largura - 8 * (medida(screen.getByTestId("casa-32")).width as number);
    if (!(sobra >= 0 && sobra < 8)) erradas.push(largura);
  }
  expect(erradas).toEqual([]);
});
