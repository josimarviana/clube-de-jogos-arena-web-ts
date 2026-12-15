// Aula 19: React Native. A lista de partidas no celular.
import { expect, jest, test } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { ListaDePartidas } from "../../src/ListaDePartidas";
import type { ResumoDaPartida } from "../../../contracts/api.ts";

const partidas: ResumoDaPartida[] = [
  { id: "p1", jogo: "damas", assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }], situacao: { terminou: false, vencedores: [] } },
  { id: "p2", jogo: "xadrez", assentos: [{ numero: 0, apelido: "caio" }, { numero: 1, apelido: "duda" }], situacao: { terminou: false, vencedores: [] } },
];

test("mostra uma linha por partida, com o jogo e os jogadores", async () => {
  await render(<ListaDePartidas carregar={() => Promise.resolve(partidas)} aoAbrir={() => {}} />);
  expect(await screen.findByText("damas: ana x beto")).toBeTruthy();
  expect(screen.getByText("xadrez: caio x duda")).toBeTruthy();
  expect(screen.getAllByRole("button").length).toBeGreaterThanOrEqual(2);
});

test("avisa enquanto carrega", async () => {
  await render(<ListaDePartidas carregar={() => new Promise(() => {})} aoAbrir={() => {}} />);
  expect(screen.getByText("Carregando...")).toBeTruthy();
});

test("lista vazia tem um aviso", async () => {
  await render(<ListaDePartidas carregar={() => Promise.resolve([])} aoAbrir={() => {}} />);
  expect(await screen.findByText("Nenhuma partida por aqui.")).toBeTruthy();
});

test("tocar numa partida abre a partida", async () => {
  const aoAbrir = jest.fn();
  await render(<ListaDePartidas carregar={() => Promise.resolve(partidas)} aoAbrir={aoAbrir} />);
  await fireEvent.press(await screen.findByText("xadrez: caio x duda"));
  expect(aoAbrir).toHaveBeenCalledWith("p2");
});

test("se falhar, avisa e deixa tentar de novo", async () => {
  const carregar = jest.fn<() => Promise<ResumoDaPartida[]>>().mockRejectedValueOnce(new TypeError("Network request failed")).mockResolvedValueOnce(partidas);
  await render(<ListaDePartidas carregar={carregar} aoAbrir={() => {}} />);
  expect(await screen.findByText("Não deu para carregar as partidas.")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Tentar de novo" }));
  expect(await screen.findByText("damas: ana x beto")).toBeTruthy();
  expect(carregar).toHaveBeenCalledTimes(2);
});

test("puxar para atualizar carrega de novo", async () => {
  const carregar = jest.fn<() => Promise<ResumoDaPartida[]>>().mockResolvedValueOnce(partidas.slice(0, 1)).mockResolvedValueOnce(partidas);
  await render(<ListaDePartidas carregar={carregar} aoAbrir={() => {}} />);
  await screen.findByText("damas: ana x beto");
  await fireEvent(screen.getByTestId("lista-de-partidas"), "refresh");
  expect(await screen.findByText("xadrez: caio x duda")).toBeTruthy();
  expect(carregar).toHaveBeenCalledTimes(2);
});
