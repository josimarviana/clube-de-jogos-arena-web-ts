// Aula 25: acessibilidade no celular. O leitor de tela lê a casa e a peça; os botões têm 48 pontos.
import { describe, expect, test } from "@jest/globals";
import type { ReactElement } from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import type { Evento, Partida } from "../../../contracts/api.ts";
import { TabuleiroNativo } from "../../src/TabuleiroNativo";
import { ListaDePartidas } from "../../src/ListaDePartidas";
import { TelaDaPartida } from "../../src/TelaDaPartida.tsx";
import { TelaDeEntrada } from "../../src/TelaDeEntrada.tsx";
import { MarcadorDeTruco } from "../../src/truco/MarcadorDeTruco.tsx";
import { App } from "../../src/App";

const inicial: EstadoDamas = { jogo: "damas", vez: 0,
  tabuleiro: [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."] };
const comDamas: EstadoDamas = { jogo: "damas", vez: 1,
  tabuleiro: [".P......", "........", "........", "........", "........", "........", ".......B", "........"] };
const partida: Partida = { id: "p1", jogo: "damas", numero: 0, estado: inicial, meuAssento: 0,
  assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }], situacao: { terminou: false, vencedores: [] } };

type Estilo = { height?: unknown; minHeight?: unknown; width?: unknown; minWidth?: unknown };
const estilo = (el: { props: { style?: unknown } }): Estilo => (StyleSheet.flatten(el.props.style as never) ?? {}) as Estilo;
const numero = (x: unknown) => (typeof x === "number" ? x : null);

/** Todo botão fora do tabuleiro tem pelo menos 48 de altura e, se disser a largura, 48 de largura. */
function confereBotoes(onde: string) {
  const botoes = screen.queryAllByRole("button").filter(b => !String(b.props.testID ?? "").startsWith("casa-"));
  expect(botoes.length).toBeGreaterThan(0);
  for (const b of botoes) {
    const s = estilo(b);
    const nome = `${onde}: ${b.props.accessibilityLabel ?? "botão"}`;
    expect([nome, Math.max(numero(s.minHeight) ?? 0, numero(s.height) ?? 0) >= 48]).toEqual([nome, true]);
    const largura = numero(s.minWidth) ?? numero(s.width);
    if (largura !== null) expect([nome, largura >= 48]).toEqual([nome, true]);
  }
}
/** Ninguém desliga o tamanho de letra que a pessoa escolheu no celular. */
function confereLetra() {
  const textos = screen.queryAllByText(/./);
  expect(textos.length).toBeGreaterThan(0);
  expect(textos.filter(t => t.props.allowFontScaling === false).map(t => t.props.children)).toEqual([]);
}

describe("o leitor de tela no tabuleiro", () => {
  test("cada casa diz o número e o que tem nela", async () => {
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={() => {}} />);
    expect(screen.getByTestId("casa-22").props.accessibilityLabel).toBe("casa 22, peça branca");
    expect(screen.getByTestId("casa-1").props.accessibilityLabel).toBe("casa 1, peça preta");
    expect(screen.getByTestId("casa-18").props.accessibilityLabel).toBe("casa 18, vazia");
    for (let n = 1; n <= 32; n++) expect(screen.getByTestId("casa-" + n).props.accessibilityRole).toBe("button");
    expect(screen.getAllByRole("button", { name: /^casa \d+, / })).toHaveLength(32);
  });
  test("as damas também", async () => {
    await render(<TabuleiroNativo estado={comDamas} largura={360} aoLance={() => {}} />);
    expect(screen.getByLabelText("casa 1, dama preta")).toBeTruthy();
    expect(screen.getByLabelText("casa 28, dama branca")).toBeTruthy();
  });
  test("a peça escolhida aparece como selecionada, e só ela", async () => {
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={() => {}} />);
    await fireEvent.press(screen.getByTestId("casa-22"));
    expect(screen.getByTestId("casa-22")).toBeSelected();
    expect(screen.getByTestId("casa-21")).not.toBeSelected();
    await fireEvent.press(screen.getByTestId("casa-21"));
    expect(screen.getByTestId("casa-21")).toBeSelected();
    expect(screen.getByTestId("casa-22")).not.toBeSelected();
  });
});

describe("botões de 48 pontos e letra do tamanho que a pessoa escolheu", () => {
  const telas: [string, () => ReactElement][] = [
    ["o marcador", () => <MarcadorDeTruco pausa={0} />],
    ["a entrada", () => <TelaDeEntrada entrar={async () => {}} aoEntrar={() => {}} />],
    ["a lista", () => <ListaDePartidas carregar={async () => [partida]} aoAbrir={() => {}} />],
    ["a lista sem rede", () => <ListaDePartidas carregar={async () => { throw new Error("sem rede"); }} aoAbrir={() => {}} />],
  ];
  test.each(telas)("%s", async (onde, tela) => {
    await render(tela());
    await screen.findAllByRole("button");
    confereBotoes(onde);
    confereLetra();
  });
  test("o marcador no meio de um truco e no fim", async () => {
    await render(<MarcadorDeTruco pausa={0} />);
    await fireEvent.press(screen.getByLabelText("Nós: Truco!"));
    confereBotoes("marcador com truco");
    await fireEvent.press(screen.getByLabelText("Eles: Seis!"));
    await fireEvent.press(screen.getByLabelText("Nós: Nove!"));
    await fireEvent.press(screen.getByLabelText("Eles: Doze!"));
    await fireEvent.press(screen.getByLabelText("Nós: aceitar"));
    await fireEvent.press(screen.getByLabelText("Nós: ganhou a mão"));
    confereBotoes("marcador no fim");
  });
  test("a partida com um lance jogado e a lista aberta", async () => {
    const p = { ...partida, numero: 2, ultimoEvento: 2 } as Partida;
    const acompanhar = (_id: string, aoEvento: (e: Evento) => void) => {
      [[22, 18], [11, 16]].forEach(([de, para], i) => aoEvento({ numero: i + 1, tipo: "lance",
        lance: { numero: i + 1, assento: i, lance: { jogo: "damas", de, para } } } as unknown as Evento));
      return () => {};
    };
    await render(<TelaDaPartida id="p1" cliente={{ partida: async () => p, jogar: async () => {} }} acompanhar={acompanhar} />);
    expect(await screen.findByText("2. 11-16")).toBeTruthy();
    await fireEvent.press(screen.getByText("Lances possíveis: 7"));
    confereBotoes("a partida com a lista");
    confereLetra();
  });
  test("o app com a partida aberta", async () => {
    await render(<App cliente={{ partidas: async () => [partida], partida: async () => partida }} />);
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    await screen.findByLabelText("Tabuleiro");
    confereBotoes("a partida");
    confereLetra();
  });
});
