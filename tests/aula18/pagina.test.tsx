// Aula 18: a página da partida, testada como o clube a usa: pelo papel e pelo nome, com o mouse e com o teclado.
import { StrictMode } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { PaginaDaPartida } from "../../app/src/paginas/PaginaDaPartida.tsx";
import { ErroDaArena } from "../../app/src/rede/cliente.ts";
import type { Partida } from "../../contracts/api.ts";
import { mesa, roteiro } from "../apoio/mesa-falsa.ts";

type Mesa = ReturnType<typeof mesa>;
const pagina = (m: Mesa, id = "p1") => <PaginaDaPartida id={id} cliente={m.cliente} acompanhar={m.acompanhar} />;
const status = () => screen.getByRole("status");
const tabuleiro = () => screen.getByRole("group", { name: "Tabuleiro" });
const botao = (nome: string) => within(tabuleiro()).getByRole("button", { name: nome });
const lances = () => within(screen.getByRole("list", { name: "Lances" })).queryAllByRole("listitem").map(li => li.textContent);

async function abrir(m: Mesa) {
  const r = render(pagina(m));
  await waitFor(() => {                                 // a situação, a escuta e as peças: o tabuleiro é desenhado num efeito, um instante depois
    expect(status()).toHaveTextContent(/vez/i);
    expect(m.acompanhar).toHaveBeenCalled();
    expect(tabuleiro().querySelector("[data-peca]")).toBeInTheDocument();
  });
  return r;
}
/** O mouse: a peça e, depois, a casa. */
async function mover(de: number, para: number) {
  await userEvent.click(botao(`peça branca na casa ${de}`));
  await userEvent.click(botao(`casa ${para}, vazia`));
}
/** O teclado: Tab até achar o botão, e Enter. */
async function teclar(nome: string) {
  const alvo = botao(nome);
  for (let i = 0; i < 60 && document.activeElement !== alvo; i++) await userEvent.tab();
  expect(alvo, "o Tab não chegou a: " + nome).toHaveFocus();
  await userEvent.keyboard("{Enter}");
}

describe("quem joga", () => {
  it("com o mouse, o lance vai para a Arena e entra na lista", async () => {
    const m = mesa();
    await abrir(m);
    await mover(24, 19);
    expect(m.cliente.jogar).toHaveBeenCalledWith("p1", { numero: 1, lance: expect.objectContaining({ de: 24, para: 19 }) });
    expect(lances()).toEqual(["24-19"]);
    await waitFor(() => expect(botao("casa 24, vazia")).toBeInTheDocument());
  });
  it("só com o teclado, também", async () => {
    const m = mesa();
    await abrir(m);
    await teclar("peça branca na casa 24");
    await teclar("casa 19, vazia");
    expect(lances()).toEqual(["24-19"]);
  });
  it("depois do lance, o foco continua no tabuleiro", async () => {
    await abrir(mesa());
    await teclar("peça branca na casa 24");
    await teclar("casa 19, vazia");
    expect(lances()).toHaveLength(1);
    await waitFor(() => expect(tabuleiro()).toContainElement(document.activeElement as HTMLElement));
  });
  it("quando o adversário joga, o foco está na casa onde a pessoa parou", async () => {
    const m = mesa();
    await abrir(m);
    await teclar("peça branca na casa 24");
    await teclar("casa 19, vazia");
    await m.joga();
    await waitFor(() => expect(botao("peça branca na casa 19")).toHaveFocus());
  });
  it("quem está fora do tabuleiro não é puxado para ele", async () => {
    const m = mesa({ jaJogados: 1 });
    render(<><button>Pedir ajuda</button>{pagina(m)}</>);
    await waitFor(() => expect(status()).toHaveTextContent("Vez do adversário"));
    const fora = screen.getByRole("button", { name: "Pedir ajuda" });
    act(() => fora.focus());
    await m.joga();
    expect(status()).toHaveTextContent("Sua vez");
    expect(fora).toHaveFocus();
  });
  it("a peça escolhida continua escolhida se a página se redesenhar", async () => {
    const m = mesa();
    const { rerender } = await abrir(m);
    await userEvent.click(botao("peça branca na casa 24"));
    rerender(pagina(m));
    await userEvent.click(botao("casa 19, vazia"));
    expect(m.cliente.jogar).toHaveBeenCalledTimes(1);
  });
  it("a captura vai com as paradas", async () => {
    const m = mesa({ jaJogados: 6 });
    await abrir(m);
    await mover(15, 13);
    expect(m.cliente.jogar).toHaveBeenCalledWith("p1",
      { numero: 7, lance: expect.objectContaining({ de: 15, para: 13, paradas: [6], captura: true }) });
  });
});

describe("quem ouve a partida", () => {
  it("a situação diz o que o adversário jogou", async () => {
    const m = mesa({ jaJogados: 1 });
    await abrir(m);
    await m.joga();
    expect(status()).toHaveTextContent("Sua vez. beto jogou 11-16.");
  });
  it("a região da situação é a mesma, do carregamento ao fim", async () => {
    const m = mesa();
    render(pagina(m));
    const antes = status();
    expect(antes).toHaveTextContent("Carregando a partida");
    await waitFor(() => expect(antes).toHaveTextContent("Sua vez"));
    await m.termina();
    expect(antes).toHaveTextContent("Você venceu");
    expect(status()).toBe(antes);
  });
  it.each([
    ["derrota", [1], "Você perdeu"],
    ["empate", [], "Empate"],
  ] as const)("o fim: %s", async (_nome, vencedores, frase) => {
    const m = mesa({ jaJogados: 2 });
    await abrir(m);
    await m.termina({ terminou: true, vencedores: [...vencedores] });
    expect(status()).toHaveTextContent(frase);
  });
  it("quem só assiste sabe de quem é a vez e quem venceu, e não joga", async () => {
    const m = mesa({ assisto: true });
    await abrir(m);
    expect(status()).toHaveTextContent("Vez de ana");
    await mover(24, 19);
    expect(m.cliente.jogar).not.toHaveBeenCalled();
    await m.termina();
    expect(status()).toHaveTextContent("ana venceu");
  });
});

describe("quando a resposta é não", () => {
  it("um lance contra as regras nem sai da página, e ela diz por quê", async () => {
    const m = mesa();
    await abrir(m);
    await mover(24, 14);
    expect(screen.getByRole("alert")).toHaveTextContent("As regras não deixam ir da casa 24 para a 14.");
    expect(m.cliente.jogar).not.toHaveBeenCalled();
  });
  it("se a Arena recusar, a página mostra o motivo, e dá para jogar de novo", async () => {
    const m = mesa();
    await abrir(m);
    m.recusarOProximo(new ErroDaArena({ type: "/erros/fora-da-vez", title: "Não é a sua vez", status: 409 }));
    await mover(24, 19);
    expect(screen.getByRole("alert")).toHaveTextContent("Não é a sua vez");
    expect(botao("peça branca na casa 24")).toBeInTheDocument();
    expect(lances()).toEqual([]);
    await mover(24, 19);
    expect(lances()).toEqual(["24-19"]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
  it("sem rede, a frase é para gente", async () => {
    const m = mesa();
    await abrir(m);
    m.recusarOProximo(new TypeError("Failed to fetch"));
    await mover(24, 19);
    expect(screen.getByRole("alert")).toHaveTextContent("Sem conexão com a Arena");
  });
  it("enquanto a Arena não responde, o segundo lance não sai", async () => {
    const m = mesa();
    await abrir(m);
    m.cliente.jogar.mockImplementation(() => new Promise(() => {}));
    await mover(24, 19);
    await mover(22, 18);
    expect(m.cliente.jogar).toHaveBeenCalledTimes(1);
  });
  it("se a partida não abrir, há um botão para tentar de novo", async () => {
    const m = mesa();
    m.cliente.partida.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    render(pagina(m));
    expect(await screen.findByRole("alert")).toHaveTextContent("Sem conexão com a Arena");
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    await waitFor(() => expect(status()).toHaveTextContent("Sua vez"));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("a conta da partida", () => {
  it("quem chega no meio vê os lances que já houve, com um pedido só", async () => {
    const m = mesa({ jaJogados: 4 });
    await abrir(m);
    await waitFor(() => expect(lances()).toEqual(roteiro.lances.slice(0, 4).map(l => l.lance.texto)));
    expect(m.cliente.partida).toHaveBeenCalledTimes(1);
  });
  it("uma mensagem do chat não busca a partida de novo", async () => {
    const m = mesa();
    await abrir(m);
    await m.conversa();
    expect(m.cliente.partida).toHaveBeenCalledTimes(1);
  });
  it("uma resposta atrasada não desfaz a posição mais nova", async () => {
    const m = mesa();
    await abrir(m);
    let chegar: (p: Partida) => void = () => {};
    await m.joga();
    m.cliente.partida.mockImplementationOnce(() => new Promise(ok => { chegar = ok; }));
    const antiga = m.foto("p1");
    await m.joga();
    await m.joga();
    expect(lances()).toHaveLength(3);
    await act(async () => chegar(antiga));
    expect(status()).toHaveTextContent("Você jogou 28-24.");
    await waitFor(() => expect(botao("casa 28, vazia")).toBeInTheDocument());
  });
  it("trocar de partida para de ouvir a primeira", async () => {
    const m = mesa();
    const { rerender, unmount } = await abrir(m);
    rerender(pagina(m, "p2"));
    await waitFor(() => expect(m.ouvindo()).toEqual(["p2"]));
    unmount();
    expect(m.ouvindo()).toEqual([]);
  });
  it("no StrictMode, cada lance aparece uma vez", async () => {
    const m = mesa({ jaJogados: 2 });
    render(<StrictMode>{pagina(m)}</StrictMode>);
    await waitFor(() => expect(lances()).toHaveLength(2));
    await mover(28, 24);
    expect(lances()).toEqual(["24-19", "11-16", "28-24"]);
  });
});
