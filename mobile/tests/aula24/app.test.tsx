// Aula 24: o convite na hora certa e o aviso que abre a partida.
import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { AppState } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { Partida } from "../../../contracts/api.ts";
import { App, type AvisosDoApp } from "../../src/App";
import { ConviteDeAviso, type SituacaoDaPermissao } from "../../src/avisos/ConviteDeAviso.tsx";
import { guardaNaMemoria } from "../../src/guarda/guarda.ts";
import { roteiro } from "../apoio/servidor-do-roteiro.ts";

const PERGUNTA = "Quer um aviso quando for a sua vez?";
const permissaoFalsa = (inicio: SituacaoDaPermissao, depois: SituacaoDaPermissao = "concedida") => ({
  ler: jest.fn(async () => inicio), pedir: jest.fn(async () => depois), abrirAjustes: jest.fn(() => {}),
});

let mudarEstado: (e: "active" | "background") => void = () => {};
beforeEach(() => {
  const ouvintes = new Set<(e: never) => void>();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_tipo, f) => {
    ouvintes.add(f as never);
    return { remove: () => { ouvintes.delete(f as never); } } as never;
  });
  mudarEstado = e => ouvintes.forEach(f => f(e as never));
});
afterEach(() => { jest.restoreAllMocks(); });

describe("o convite", () => {
  test("aceitar pergunta ao celular uma vez, e o convite some", async () => {
    const permissao = permissaoFalsa("perguntar");
    await render(<ConviteDeAviso permissao={permissao} guarda={guardaNaMemoria()} />);
    expect(await screen.findByText(PERGUNTA)).toBeTruthy();
    expect(permissao.pedir).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("button", { name: "Quero" }));
    expect(permissao.pedir).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(PERGUNTA)).toBeNull();
  });
  test("agora não: some, não gasta a pergunta do celular e não volta", async () => {
    const permissao = permissaoFalsa("perguntar");
    const guarda = guardaNaMemoria();
    const { unmount } = await render(<ConviteDeAviso permissao={permissao} guarda={guarda} />);
    await fireEvent.press(await screen.findByRole("button", { name: "Agora não" }));
    expect(screen.queryByText(PERGUNTA)).toBeNull();
    await unmount();
    await render(<ConviteDeAviso permissao={permissao} guarda={guarda} />);
    await act(async () => {});
    expect(screen.queryByText(PERGUNTA)).toBeNull();
    expect(permissao.pedir).not.toHaveBeenCalled();
  });
  test("já concedida: nada na tela", async () => {
    await render(<ConviteDeAviso permissao={permissaoFalsa("concedida")} />);
    await act(async () => {});
    expect(screen.queryByRole("button")).toBeNull();
  });
  test("negada: leva aos ajustes, e percebe a mudança na volta", async () => {
    const permissao = permissaoFalsa("negada");
    await render(<ConviteDeAviso permissao={permissao} />);
    await fireEvent.press(await screen.findByRole("button", { name: "Abrir os ajustes" }));
    expect(permissao.abrirAjustes).toHaveBeenCalledTimes(1);
    expect(permissao.pedir).not.toHaveBeenCalled();
    permissao.ler.mockResolvedValue("concedida");
    await act(async () => { mudarEstado("background"); mudarEstado("active"); });
    expect(screen.queryByRole("button")).toBeNull();
  });
});

const mesa = (id: string, outro: string, lances: number, vez: 0 | 1): Partida => ({
  id, jogo: "damas", numero: lances, meuAssento: 0, estado: { ...roteiro.inicial, vez }, situacao: { terminou: false, vencedores: [] },
  assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: outro }],
});
async function abrirApp(mesas: Partida[], situacao: SituacaoDaPermissao = "concedida") {
  let tocar: (id: string) => void = () => {};
  const olhando = jest.fn<(p: string | null) => void>();
  const avisos: AvisosDoApp = { permissao: permissaoFalsa(situacao), olhando, aoTocar: f => { tocar = f; return () => { tocar = () => {}; }; } };
  const cliente = { partidas: jest.fn(async () => mesas), partida: jest.fn(async (id: string) => mesas.find(m => m.id === id)!) };
  await render(<App cliente={cliente} avisos={avisos} />);
  await screen.findByText(`damas: ana x ${mesas[0]!.assentos[1]!.apelido}`);
  return { cliente, olhando, tocar: (id: string) => act(async () => { tocar(id); }) };
}
const voltar = () => fireEvent.press(screen.getByRole("button", { name: "Voltar para as partidas" }));

describe("os avisos no app", () => {
  test("o convite espera você jogar e passar a vez", async () => {
    await abrirApp([mesa("p1", "beto", 1, 1), mesa("p2", "carla", 2, 0), mesa("p3", "davi", 0, 1)], "perguntar");
    expect(screen.queryByText(PERGUNTA)).toBeNull();
    await fireEvent.press(screen.getByText("damas: ana x carla"));
    await screen.findByText("Sua vez");
    expect(screen.queryByText(PERGUNTA)).toBeNull();
    await voltar();
    await fireEvent.press(screen.getByText("damas: ana x davi"));
    await screen.findByText("Vez do adversário");
    expect(screen.queryByText(PERGUNTA)).toBeNull();
    await voltar();
    await fireEvent.press(screen.getByText("damas: ana x beto"));
    expect(await screen.findByText(PERGUNTA)).toBeTruthy();
  });
  test("o avisador sabe qual partida está na tela", async () => {
    const { olhando } = await abrirApp([mesa("p1", "beto", 1, 1)]);
    expect(olhando).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("damas: ana x beto"));
    await screen.findByLabelText("Tabuleiro");
    expect(olhando).toHaveBeenLastCalledWith("p1");
    await voltar();
    expect(olhando).toHaveBeenLastCalledWith(null);
  });
  test("tocar no aviso abre a partida, e voltar leva à lista", async () => {
    const { cliente, olhando, tocar } = await abrirApp([mesa("p1", "beto", 1, 1), mesa("p2", "carla", 2, 0)]);
    await tocar("p2");
    expect(await screen.findByText("Sua vez")).toBeTruthy();
    expect(cliente.partida.mock.calls).toEqual([["p2"]]);
    expect(olhando).toHaveBeenLastCalledWith("p2");
    await voltar();
    expect(screen.queryByLabelText("Tabuleiro")).toBeNull();
    expect(screen.getByText("damas: ana x beto")).toBeTruthy();
  });
  test("de uma partida para outra: troca o tabuleiro, e um Voltar basta", async () => {
    const { cliente, olhando, tocar } = await abrirApp([mesa("p1", "beto", 1, 1), mesa("p2", "carla", 2, 0)]);
    await fireEvent.press(screen.getByText("damas: ana x beto"));
    await screen.findByText("Vez do adversário");
    let chegar = () => {};
    cliente.partida.mockImplementationOnce(() => new Promise(ok => { chegar = () => ok(mesa("p2", "carla", 2, 0)); }));
    await tocar("p2");
    expect(screen.getByText("Carregando...")).toBeTruthy();      // e não o tabuleiro da outra partida
    expect(screen.queryByText("Vez do adversário")).toBeNull();
    await act(async () => { chegar(); });
    expect(await screen.findByText("Sua vez")).toBeTruthy();
    expect(olhando).toHaveBeenLastCalledWith("p2");
    await tocar("p2");
    await voltar();
    expect(screen.queryByLabelText("Tabuleiro")).toBeNull();
    expect(olhando).toHaveBeenLastCalledWith(null);
  });
});
