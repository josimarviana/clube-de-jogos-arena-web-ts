// Aula 19: React Native. A lista de partidas no celular.
import { expect, jest, test } from "@jest/globals";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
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

// ---- da aula 19 em diante, além dos seis primeiros

const rapida = Promise.resolve(partidas);
const mesa = (id: string, ...apelidos: string[]): ResumoDaPartida =>
  ({ id, jogo: "baralho", assentos: apelidos.map((apelido, numero) => ({ numero, apelido })), situacao: { terminou: false, vencedores: [] } });

test("a linha é um botão com o nome da partida", async () => {
  await render(<ListaDePartidas carregar={() => Promise.resolve(partidas)} aoAbrir={() => {}} />);
  expect(await screen.findByRole("button", { name: "damas: ana x beto" })).toBeTruthy();
});

test("a mesa de quatro mostra os quatro", async () => {
  await render(<ListaDePartidas carregar={() => Promise.resolve([mesa("t", "ana", "beto", "caio", "duda")])} aoAbrir={() => {}} />);
  expect(await screen.findByText("baralho: ana x beto x caio x duda")).toBeTruthy();
});

test("com 500 partidas, monta só as primeiras linhas", async () => {
  const muitas = Array.from({ length: 500 }, (_, i) => mesa("m" + i, "a" + i, "b" + i));
  await render(<ListaDePartidas carregar={() => Promise.resolve(muitas)} aoAbrir={() => {}} />);
  expect(await screen.findByText("baralho: a0 x b0")).toBeTruthy();
  expect(screen.getAllByRole("button").length).toBeLessThan(100);
  expect(screen.queryByText("baralho: a499 x b499")).toBeNull();
});

test("enquanto atualiza, a lista antiga continua na tela", async () => {
  let responder: (p: ResumoDaPartida[]) => void = () => {};
  const carregar = jest.fn<() => Promise<ResumoDaPartida[]>>().mockResolvedValueOnce(partidas)
    .mockImplementationOnce(() => new Promise(certo => { responder = certo; }));
  await render(<ListaDePartidas carregar={carregar} aoAbrir={() => {}} />);
  await screen.findByText("damas: ana x beto");
  expect(girando()).toBe(false);
  const puxada = fireEvent(screen.getByTestId("lista-de-partidas"), "refresh");   // sem await: a resposta ainda não veio
  await waitFor(() => expect(girando()).toBe(true));
  expect(screen.getByText("damas: ana x beto")).toBeTruthy();
  expect(screen.queryByText("Carregando...")).toBeNull();
  await act(async () => { responder(partidas); await puxada; });
  await waitFor(() => expect(girando()).toBe(false));
});

test("se a atualização falhar, a lista fica e o aviso aparece", async () => {
  const carregar = jest.fn<() => Promise<ResumoDaPartida[]>>().mockResolvedValueOnce(partidas)
    .mockRejectedValueOnce(new TypeError("Network request failed")).mockResolvedValueOnce(partidas);
  await render(<ListaDePartidas carregar={carregar} aoAbrir={() => {}} />);
  await screen.findByText("damas: ana x beto");
  await fireEvent(screen.getByTestId("lista-de-partidas"), "refresh");
  expect(await screen.findByText("Não deu para carregar as partidas.")).toBeTruthy();
  expect(screen.getByText("damas: ana x beto")).toBeTruthy();
  await waitFor(() => expect(girando()).toBe(false));
  await fireEvent(screen.getByTestId("lista-de-partidas"), "refresh");
  await waitFor(() => expect(screen.queryByText("Não deu para carregar as partidas.")).toBeNull());
});

test("a lista vazia também se atualiza", async () => {
  const carregar = jest.fn<() => Promise<ResumoDaPartida[]>>().mockResolvedValueOnce([]).mockResolvedValueOnce(partidas);
  await render(<ListaDePartidas carregar={carregar} aoAbrir={() => {}} />);
  await screen.findByText("Nenhuma partida por aqui.");
  await fireEvent(screen.getByTestId("lista-de-partidas"), "refresh");
  expect(await screen.findByText("damas: ana x beto")).toBeTruthy();
  expect(screen.queryByText("Nenhuma partida por aqui.")).toBeNull();
});

test("tentar de novo volta a avisar que carrega", async () => {
  const carregar = jest.fn<() => Promise<ResumoDaPartida[]>>().mockRejectedValueOnce(new TypeError("Network request failed"))
    .mockImplementationOnce(() => new Promise(() => {}));
  await render(<ListaDePartidas carregar={carregar} aoAbrir={() => {}} />);
  await fireEvent.press(await screen.findByRole("button", { name: "Tentar de novo" }));
  expect(screen.getByText("Carregando...")).toBeTruthy();
  expect(screen.queryByText("Não deu para carregar as partidas.")).toBeNull();
});

test("a resposta atrasada de uma busca antiga não entra na tela", async () => {
  let responder: (p: ResumoDaPartida[]) => void = () => {};
  const lenta = () => new Promise<ResumoDaPartida[]>(certo => { responder = certo; });
  await render(<ListaDePartidas carregar={lenta} aoAbrir={() => {}} />);
  await screen.rerender(<ListaDePartidas carregar={() => rapida} aoAbrir={() => {}} />);
  await screen.findByText("xadrez: caio x duda");
  await act(async () => { responder([mesa("velha", "ana", "beto")]); });
  expect(screen.getByText("xadrez: caio x duda")).toBeTruthy();
  expect(screen.queryByText("baralho: ana x beto")).toBeNull();
});

test("nenhuma peça da página, em nenhuma das telas: nada de div, ul ou button", async () => {
  const daPagina = () => pecas(screen.toJSON()).filter(tipo => /^[a-z]/.test(tipo));
  const carregar = jest.fn<() => Promise<ResumoDaPartida[]>>().mockRejectedValueOnce(new TypeError("Network request failed"))
    .mockImplementationOnce(() => new Promise(certo => setTimeout(() => certo(partidas), 50)));
  await render(<ListaDePartidas carregar={carregar} aoAbrir={() => {}} />);
  await screen.findByText("Não deu para carregar as partidas.");
  expect(daPagina()).toEqual([]);
  await fireEvent.press(screen.getByRole("button", { name: "Tentar de novo" }));
  expect(screen.getByText("Carregando...")).toBeTruthy();
  expect(daPagina()).toEqual([]);
  await screen.findByText("damas: ana x beto");
  expect(daPagina()).toEqual([]);
});

/** O círculo de "puxar para atualizar" está girando? */
function girando(): boolean {
  return screen.getByTestId("lista-de-partidas").props.refreshControl.props.refreshing;
}

/** Os tipos de todas as peças da tela: "View", "Text", "RCTScrollView"... */
function pecas(no: unknown): string[] {
  if (Array.isArray(no)) return no.flatMap(pecas);
  if (no === null || typeof no !== "object") return [];
  const { type, children } = no as { type: string; children?: unknown[] };
  return [type, ...pecas(children ?? [])];
}

