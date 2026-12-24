// Aula 15: componentes e props.
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { CartaoDoJogador } from "../../app/src/componentes/CartaoDoJogador.tsx";
import type { Jogador } from "../../contracts/api.ts";

const ana: Jogador = { apelido: "ana clara", escola: "Escola do Córrego Rico", papel: "jogador", elo: { xadrez: 1310, damas: 1200 } };

describe("o cartão do jogador", () => {
  it("é um artigo com o apelido num h2", () => {
    render(<CartaoDoJogador jogador={ana} />);
    const cartao = screen.getByRole("article");
    expect(within(cartao).getByRole("heading", { level: 2 })).toHaveTextContent("ana clara");
  });
  it("com foto, mostra a imagem com o apelido no alt", () => {
    render(<CartaoDoJogador jogador={ana} foto="/fotos/ana.jpg" />);
    const img = screen.getByRole("img", { name: "ana clara" });
    expect(img).toHaveAttribute("src", "/fotos/ana.jpg");
  });
  it("sem foto, mostra as iniciais, escondidas do leitor de tela", () => {
    const { container } = render(<CartaoDoJogador jogador={ana} />);
    expect(screen.queryByRole("img")).toBeNull();
    const iniciais = container.querySelector('[aria-hidden="true"]');
    expect(iniciais).toHaveTextContent(/^AC$/);
  });
  it("apelido de uma palavra dá uma inicial", () => {
    const { container } = render(<CartaoDoJogador jogador={{ ...ana, apelido: "beto" }} />);
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent(/^B$/);
  });
  it("mostra a escola e o elo de cada jogo em ordem alfabética", () => {
    render(<CartaoDoJogador jogador={ana} />);
    expect(screen.getByText("Escola do Córrego Rico")).toBeInTheDocument();
    const itens = screen.getAllByRole("listitem").map(li => li.textContent);
    expect(itens).toEqual(["damas: 1200", "xadrez: 1310"]);
  });
  it("sem escola, não sobra rótulo vazio", () => {
    const { container } = render(<CartaoDoJogador jogador={{ apelido: "beto", papel: "jogador", elo: {} }} />);
    expect(container.textContent).not.toMatch(/undefined|null/);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});

describe("o cartão nos limites", () => {
  it("de um apelido com três palavras e espaços sobrando, ficam duas iniciais", () => {
    const { container } = render(<CartaoDoJogador jogador={{ ...ana, apelido: "  ana  clara souza " }} />);
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent(/^AC$/);
  });
  it("elo zero também aparece", () => {
    render(<CartaoDoJogador jogador={{ ...ana, elo: { damas: 0 } }} />);
    expect(screen.getByRole("listitem")).toHaveTextContent("damas: 0");
  });
  it("sem jogos, não sobra uma lista vazia nem um zero solto", () => {
    const { container } = render(<CartaoDoJogador jogador={{ ...ana, elo: {} }} />);
    expect(screen.queryByRole("list")).toBeNull();
    expect(container).not.toHaveTextContent("0");
  });
  it("um apelido com marcação é só texto", () => {
    const { container } = render(<CartaoDoJogador jogador={{ ...ana, apelido: "<b>dani</b>" }} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("<b>dani</b>");
    expect(container.querySelector("b")).toBeNull();
  });
  it("o que a tela põe dentro do cartão aparece no pé dele", () => {
    render(<CartaoDoJogador jogador={ana}><button>Convidar</button></CartaoDoJogador>);
    const cartao = screen.getByRole("article");
    expect(cartao.lastElementChild).toBe(within(cartao).getByRole("button", { name: "Convidar" }));
  });
});
