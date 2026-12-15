// Aula 20: o tabuleiro cabe no celular e voltar não perde a partida.
import { describe, expect, jest, test } from "@jest/globals";
import { StyleSheet } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { TabuleiroNativo } from "../../src/TabuleiroNativo";
import { App } from "../../src/App";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import type { Partida } from "../../../contracts/api.ts";

const inicial: EstadoDamas = { jogo: "damas", vez: 0,
  tabuleiro: [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."] };
const largura = (el: { props: { style?: unknown } }) => Number(StyleSheet.flatten(el.props.style as never)?.width ?? NaN);

describe("o tabuleiro", () => {
  test("cabe numa tela de 360 pontos", async () => {
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={() => {}} />);
    const casas = Array.from({ length: 32 }, (_, i) => screen.getByTestId("casa-" + (i + 1)));
    for (const c of casas) {
      expect(largura(c)).toBeLessThanOrEqual(45);
      expect(largura(c) * 8).toBeLessThanOrEqual(360);
    }
  });
  test("numa tela menor, encolhe", async () => {
    await render(<TabuleiroNativo estado={inicial} largura={300} aoLance={() => {}} />);
    expect(largura(screen.getByTestId("casa-1")) * 8).toBeLessThanOrEqual(300);
  });
  test("tem 24 peças nas casas do começo", async () => {
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={() => {}} />);
    expect(screen.getByTestId("peca-1")).toBeTruthy();
    expect(screen.getByTestId("peca-32")).toBeTruthy();
    expect(screen.queryByTestId("peca-13")).toBeNull();
    expect(screen.getAllByLabelText("peça branca")).toHaveLength(12);
    expect(screen.getAllByLabelText("peça preta")).toHaveLength(12);
  });
  test("tocar na peça de 22 e na casa 18 faz o lance", async () => {
    const aoLance = jest.fn();
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={aoLance} />);
    await fireEvent.press(screen.getByTestId("casa-22"));
    await fireEvent.press(screen.getByTestId("casa-18"));
    expect(aoLance).toHaveBeenCalledWith(expect.objectContaining({ jogo: "damas", de: 22, para: 18 }));
  });
  test("peça do adversário não se escolhe", async () => {
    const aoLance = jest.fn();
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={aoLance} />);
    await fireEvent.press(screen.getByTestId("casa-9"));
    await fireEvent.press(screen.getByTestId("casa-13"));
    expect(aoLance).not.toHaveBeenCalled();
  });
});

describe("o app", () => {
  const partida: Partida = { id: "p1", jogo: "damas", numero: 0, estado: inicial, meuAssento: 0,
    assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }], situacao: { terminou: false, vencedores: [] } };
  const cliente = () => ({
    partidas: jest.fn(() => Promise.resolve([partida])),
    partida: jest.fn((_id: string) => Promise.resolve(partida)),
  });

  test("abre a partida da lista com o tabuleiro e a vez", async () => {
    const c = cliente();
    await render(<App cliente={c} />);
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    expect(await screen.findByLabelText("Tabuleiro")).toBeTruthy();
    expect(screen.getByText("Sua vez")).toBeTruthy();
    expect(c.partida).toHaveBeenCalledWith("p1");
  });

  test("voltar e abrir de novo mostra a partida na hora, sem pedir outra vez", async () => {
    const c = cliente();
    await render(<App cliente={c} />);
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    await screen.findByLabelText("Tabuleiro");
    await fireEvent.press(screen.getByRole("button", { name: "Voltar para as partidas" }));
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    await act(async () => {});
    expect(screen.getByLabelText("Tabuleiro")).toBeTruthy();
    expect(screen.queryByText("Carregando...")).toBeNull();
    expect(c.partida).toHaveBeenCalledTimes(1);
  });
});
