// Aula 20: o tabuleiro cabe no celular e voltar não perde a partida.
import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { BackHandler, Dimensions, StyleSheet } from "react-native";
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
  test("numa largura que não divide por 8, as casas são inteiras, quadradas e iguais", async () => {
    await render(<TabuleiroNativo estado={inicial} largura={396} aoLance={() => {}} />);
    const lados = Array.from({ length: 32 }, (_, i) => StyleSheet.flatten(screen.getByTestId("casa-" + (i + 1)).props.style as never) as { width: number; height: number });
    for (const { width, height } of lados) expect([width, height]).toEqual([49, 49]);
  });
  test("mudar de ideia: vale a última peça escolhida", async () => {
    const aoLance = jest.fn();
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={aoLance} />);
    for (const casa of [22, 23, 18]) await fireEvent.press(screen.getByTestId("casa-" + casa));
    expect(aoLance).toHaveBeenCalledTimes(1);
    expect(aoLance).toHaveBeenCalledWith(expect.objectContaining({ de: 23, para: 18 }));
  });
  test("depois do lance, a escolha acaba", async () => {
    const aoLance = jest.fn();
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={aoLance} />);
    for (const casa of [22, 18, 17]) await fireEvent.press(screen.getByTestId("casa-" + casa));
    expect(aoLance).toHaveBeenCalledTimes(1);
  });
  test("casa vazia sem peça escolhida e casa com peça do adversário não fazem lance", async () => {
    const aoLance = jest.fn();
    await render(<TabuleiroNativo estado={inicial} largura={360} aoLance={aoLance} />);
    for (const casa of [18, 22, 9]) await fireEvent.press(screen.getByTestId("casa-" + casa));
    expect(aoLance).not.toHaveBeenCalled();
  });
  test("na vez das pretas, a dama preta anda e a peça branca não", async () => {
    const aoLance = jest.fn();
    const damas: EstadoDamas = { jogo: "damas", vez: 1,
      tabuleiro: ["...B....", "........", "........", "........", "........", "........", ".b......", "......P."] };
    await render(<TabuleiroNativo estado={damas} largura={360} aoLance={aoLance} />);
    expect(screen.getByLabelText("dama branca")).toBe(screen.getByTestId("peca-2"));
    expect(screen.getByLabelText("dama preta")).toBe(screen.getByTestId("peca-32"));
    for (const casa of [25, 21, 32, 27]) await fireEvent.press(screen.getByTestId("casa-" + casa));
    expect(aoLance.mock.calls).toEqual([[expect.objectContaining({ de: 32, para: 27 })]]);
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

  // O botão ou o gesto de voltar do Android: pergunta a quem se inscreveu, do último para o primeiro.
  // Se ninguém responder true, o Android fecha o app.
  type Ouvinte = Parameters<typeof BackHandler.addEventListener>[1];
  const voltarDoCelular = (inscritos: Set<Ouvinte>) => act(async () => { fechou = ![...inscritos].reverse().some(f => f({} as never)); });
  let fechou = false;
  const ouvirVoltar = () => {
    const inscritos = new Set<Ouvinte>();
    jest.spyOn(BackHandler, "addEventListener").mockImplementation((_evento, f) => {
      inscritos.add(f);
      return { remove: () => { inscritos.delete(f); } };
    });
    return inscritos;
  };
  const janela = Dimensions.get("window");
  afterEach(() => { jest.restoreAllMocks(); Dimensions.set({ window: janela, screen: janela }); });

  test("o Voltar do celular fecha a partida, e só na lista ele sai do app", async () => {
    const inscritos = ouvirVoltar();
    await render(<App cliente={cliente()} />);
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    await screen.findByLabelText("Tabuleiro");
    await voltarDoCelular(inscritos);
    expect(fechou).toBe(false);
    expect(screen.queryByLabelText("Tabuleiro")).toBeNull();
    expect(await screen.findByText("damas: ana x beto")).toBeTruthy();
    await voltarDoCelular(inscritos);
    expect(fechou).toBe(true);
  });

  test("a lista fica embaixo da partida: voltar não busca a lista de novo", async () => {
    const c = cliente();
    await render(<App cliente={c} />);
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    await screen.findByLabelText("Tabuleiro");
    await fireEvent.press(screen.getByRole("button", { name: "Voltar para as partidas" }));
    expect(screen.getByText("damas: ana x beto")).toBeTruthy();
    expect(c.partidas).toHaveBeenCalledTimes(1);
  });

  test("dois toques rápidos na linha abrem uma partida só", async () => {
    await render(<App cliente={cliente()} />);
    const linha = await screen.findByText("damas: ana x beto");
    await fireEvent.press(linha);
    await fireEvent.press(linha);   // a lista ainda está montada, embaixo
    await screen.findByLabelText("Tabuleiro");
    await fireEvent.press(screen.getByRole("button", { name: "Voltar para as partidas" }));
    expect(screen.queryByLabelText("Tabuleiro")).toBeNull();
    expect(screen.getByText("damas: ana x beto")).toBeTruthy();
  });

  test("cada partida mostra a sua mesa", async () => {
    const outra: Partida = { ...partida, id: "p2", estado: { ...inicial, vez: 1 }, assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "carla" }] };
    const c = { partidas: async () => [partida, outra], partida: jest.fn(async (id: string) => (id === "p1" ? partida : outra)) };
    await render(<App cliente={c} />);
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    expect(await screen.findByText("Sua vez")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Voltar para as partidas" }));
    await fireEvent.press(await screen.findByText("damas: ana x carla"));
    expect(await screen.findByText("Vez do adversário")).toBeTruthy();
    expect(c.partida.mock.calls).toEqual([["p1"], ["p2"]]);
  });

  test("se a partida não abrir, avisa e tenta de novo", async () => {
    const c = cliente();
    c.partida.mockRejectedValueOnce(new TypeError("Network request failed"));
    await render(<App cliente={c} />);
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    expect(await screen.findByText("Não deu para abrir a partida.")).toBeTruthy();
    expect(screen.queryByText("Carregando...")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByLabelText("Tabuleiro")).toBeTruthy();
    expect(screen.queryByText("Não deu para abrir a partida.")).toBeNull();
  });

  test.each([[360, 43], [1024, 60]])("numa tela de %i pontos, a casa tem %i", async (width, lado) => {
    const tela = { width, height: 800, scale: 2, fontScale: 1 };
    Dimensions.set({ window: tela, screen: tela });
    await render(<App cliente={cliente()} />);
    await fireEvent.press(await screen.findByText("damas: ana x beto"));
    await screen.findByLabelText("Tabuleiro");
    expect(largura(screen.getByTestId("casa-1"))).toBe(lado);
  });
});
