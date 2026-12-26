// Aula 25: quem enxerga pouco. As marcas da tela têm contraste de 3 para 1 com o que está em volta, e a letra pode crescer.
import { describe, expect, test } from "@jest/globals";
import { StyleSheet } from "react-native";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import { TabuleiroNativo } from "../../src/TabuleiroNativo";
import { TelaDeEntrada } from "../../src/TelaDeEntrada.tsx";
import { MarcadorDeTruco } from "../../src/truco/MarcadorDeTruco.tsx";

const estado: EstadoDamas = { jogo: "damas", vez: 0,
  tabuleiro: [".P......", "........", ".p......", "........", "........", "b.......", "........", "B......."] };

function luz(cor: string): number {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a: string, b: string): number {
  const [clara, escura] = [luz(a), luz(b)].sort((x, y) => y - x) as [number, number];
  return (clara + 0.05) / (escura + 0.05);
}
type Estilo = { backgroundColor?: string; borderColor?: string; borderWidth?: number };
const estilo = (id: string) => (StyleSheet.flatten(screen.getByTestId(id).props.style as never) ?? {}) as Estilo;

describe("dá para ver", () => {
  const mostrar = () => render(<TabuleiroNativo estado={estado} largura={360} aoLance={() => {}} />);
  test("a dama tem uma coroa, e a peça comum não", async () => {
    await mostrar();
    expect(screen.getByTestId("coroa-1")).toBeTruthy();
    expect(screen.getByTestId("coroa-29")).toBeTruthy();
    expect(screen.queryByTestId("coroa-9")).toBeNull();
    expect(screen.queryByTestId("coroa-21")).toBeNull();
  });
  test.each([["preta", 1], ["branca", 29]])("a coroa da dama %s aparece sobre a peça", async (_cor, casa) => {
    await mostrar();
    expect(estilo("coroa-" + casa).borderWidth).toBeGreaterThanOrEqual(3);
    expect(contraste(estilo("coroa-" + casa).borderColor!, estilo("peca-" + casa).backgroundColor!)).toBeGreaterThanOrEqual(3);
  });
  test("a casa escolhida tem uma borda que se vê de dentro e de fora", async () => {
    await mostrar();
    const comum = estilo("casa-22").backgroundColor!;
    await fireEvent.press(screen.getByTestId("casa-21"));
    const { borderColor, borderWidth, backgroundColor } = estilo("casa-21");
    expect(borderWidth).toBeGreaterThanOrEqual(2);
    expect(contraste(borderColor!, comum)).toBeGreaterThanOrEqual(3);
    expect(contraste(borderColor!, backgroundColor!)).toBeGreaterThanOrEqual(3);
  });
});

describe("a letra pode crescer", () => {
  test("o marcador rola quando não cabe, até o último botão", async () => {
    await render(<MarcadorDeTruco pausa={0} />);
    const rola = screen.container.queryAll(e => e.type === "RCTScrollView");
    expect(rola).toHaveLength(1);
    expect(within(rola[0]!).getByLabelText("Empatou")).toBeTruthy();
  });
  test("a entrada também rola", async () => {
    await render(<TelaDeEntrada entrar={async () => {}} aoEntrar={() => {}} />);
    expect(screen.container.queryAll(e => e.type === "RCTScrollView")).toHaveLength(1);
  });
  test("o teto do placar deixa a letra crescer pelo menos metade", async () => {
    await render(<MarcadorDeTruco pausa={0} />);
    expect(screen.getByTestId("pontos-0").props.maxFontSizeMultiplier).toBeGreaterThanOrEqual(1.5);
    expect(screen.getByTestId("valor").props.maxFontSizeMultiplier).toBeUndefined();
  });
  test("o nome e os pontos são uma parada só do leitor", async () => {
    await render(<MarcadorDeTruco pausa={0} nomes={["Ana e Carla", "Dani e Davi"]} />);
    const grupo = screen.getByLabelText("Ana e Carla: 0 pontos");
    expect(grupo.props.accessible).toBe(true);
    expect(within(grupo).getByText("Ana e Carla")).toBeTruthy();
    expect(within(grupo).getByTestId("pontos-0")).toHaveTextContent("0");
  });
});
