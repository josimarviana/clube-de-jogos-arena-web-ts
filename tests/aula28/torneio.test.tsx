// Aula 28: o torneio no site. As funções puras, o cliente e a página, contra uma Arena de mentira.
import { describe, expect, test } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { RodadaDoTorneio } from "../../contracts/api.ts";
import { ClienteArena } from "../../app/src/rede/cliente.ts";
import { linhasDaRodada, minhaLinha, podeInscrever, pontosEmTexto, rotuloDoEstado } from "../../app/src/torneio/tabela.ts";
import { PaginaDoTorneio } from "../../app/src/paginas/PaginaDoTorneio.tsx";
import { arenaDeTorneio, BASE_DO_TORNEIO, torneiosDeExemplo } from "../apoio/torneio-falso.ts";

const AGORA = new Date("2026-12-15T12:00:00Z");
const exemplo = () => torneiosDeExemplo(AGORA);

describe("a tabela do torneio (funções puras)", () => {
  test("o estado em palavras", () => {
    expect(["inscricoes", "andamento", "encerrado", "cancelado"].map(e => rotuloDoEstado(e as never)))
      .toEqual(["Inscrições abertas", "Em andamento", "Encerrado", "Cancelado"]);
  });
  test("pontos com vírgula", () => {
    expect([0, 0.5, 1, 1.5, 2, 10.25].map(pontosEmTexto)).toEqual(["0", "0,5", "1", "1,5", "2", "10,25"]);
  });
  test("quem pode se inscrever", () => {
    const [aberto, andamento] = exemplo().torneios;
    expect(podeInscrever(aberto!, "davi", AGORA)).toBe(true);
    expect(podeInscrever(aberto!, "ana", AGORA)).toBe(false);                       // já está
    expect(podeInscrever(aberto!, "davi", new Date(Date.parse(aberto!.inicio)))).toBe(false); // na hora de começar
    expect(podeInscrever(andamento!, "fabi", AGORA)).toBe(false);
    expect(minhaLinha(andamento!, "ana")?.posicao).toBe(2);
    expect(minhaLinha(andamento!, "fabi")).toBeUndefined();
  });
  test("as linhas da rodada: mesas na ordem, nomes pelos assentos, folgas no fim", () => {
    const [r1, r2] = exemplo().rodadas["t-andamento"]!;
    expect(linhasDaRodada(r1!, "edu")).toEqual([
      { texto: "Mesa 1: beto x carla, beto venceu", minha: false },
      { texto: "Mesa 2: ana x davi, empate", minha: false },
      { texto: "Folga: edu", minha: true },
    ]);
    expect(linhasDaRodada(r2!, "ana").map(l => [l.texto, l.minha])).toEqual([
      ["Mesa 1: beto x edu, em jogo", false],
      ["Mesa 2: ana x carla, ana venceu", true],
      ["Folga: davi", false],
    ]);
    expect(linhasDaRodada(r2!).every(l => !l.minha)).toBe(true);
    const vazia: RodadaDoTorneio = { numero: 1, partidas: [], folgas: [] };
    expect(linhasDaRodada(vazia, "ana")).toEqual([]);
  });
});

async function entrar(apelido: string) {
  const arena = arenaDeTorneio(AGORA);
  const cliente = new ClienteArena(BASE_DO_TORNEIO, { fetch: arena.fetch });
  await cliente.entrar(apelido, "segredo");
  return { arena, cliente };
}

describe("o cliente fala de torneios", () => {
  test("lista, detalha, inscreve com o token e busca as rodadas", async () => {
    const { arena, cliente } = await entrar("davi");
    expect((await cliente.torneios()).map(t => [t.id, t.estado])).toEqual(
      [["t-aberto", "inscricoes"], ["t-andamento", "andamento"], ["t-encerrado", "encerrado"]]);
    expect((await cliente.torneio("t-andamento")).escolas[0]).toEqual({ posicao: 1, escola: "IFTM Paracatu", pontos: 3, jogadores: 2 });
    expect(await cliente.inscrever("t-aberto")).toEqual({ torneio: "t-aberto", apelido: "davi" });
    expect((await cliente.rodadas("t-andamento")).map(r => r.folgas)).toEqual([["edu"], ["davi"]]);
    expect(arena.pedidos.slice(1).map(p => `${p.metodo} ${p.caminho}`)).toEqual([
      "GET /torneios", "GET /torneios/t-andamento", "POST /torneios/t-aberto/inscricoes", "GET /torneios/t-andamento/rodadas"]);
    expect(arena.pedidos[3]!.autorizacao).toBe("Bearer tok-davi");
  });
  test("um torneio que não existe vira ErroDaArena 404", async () => {
    const { cliente } = await entrar("davi");
    await expect(cliente.torneio("nao-tem")).rejects.toMatchObject({ problema: { status: 404 } });
  });
});

describe("a página do torneio", () => {
  test("nas inscrições: estado, inscritos, botão; inscrever busca de novo e o botão some", async () => {
    const { arena, cliente } = await entrar("davi");
    render(<PaginaDoTorneio id="t-aberto" cliente={cliente} apelido="davi" agora={() => AGORA} />);
    expect(screen.getByText("Carregando...")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { level: 1, name: "Copa da Primavera" })).toBeInTheDocument();
    expect(screen.getByText("Inscrições abertas")).toBeInTheDocument();
    expect(screen.getByText("3 inscritos")).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole("button", { name: "Inscrever-me" }));
    expect(await screen.findByText("4 inscritos")).toBeInTheDocument();
    expect(screen.getByText("Você está inscrito")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Inscrever-me" })).toBeNull();
    expect(arena.pedidos.filter(p => p.metodo === "POST" && p.caminho.endsWith("/inscricoes"))).toHaveLength(1);
  });
  test("quem já está inscrito não vê o botão", async () => {
    const { cliente } = await entrar("ana");
    render(<PaginaDoTorneio id="t-aberto" cliente={cliente} apelido="ana" agora={() => AGORA} />);
    expect(await screen.findByText("Você está inscrito")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Inscrever-me" })).toBeNull();
  });
  test("se as inscrições fecharem antes do toque, o erro da Arena aparece e nada quebra", async () => {
    const { arena, cliente } = await entrar("davi");
    render(<PaginaDoTorneio id="t-aberto" cliente={cliente} apelido="davi" agora={() => AGORA} />);
    const botao = await screen.findByRole("button", { name: "Inscrever-me" });
    arena.fechar("t-aberto");
    await userEvent.setup().click(botao);
    expect(await screen.findByRole("alert")).toHaveTextContent("Inscrições encerradas");
  });
  test("em andamento: classificação, escolas e rodadas, com a linha de quem olha marcada", async () => {
    const { cliente } = await entrar("ana");
    render(<PaginaDoTorneio id="t-andamento" cliente={cliente} apelido="ana" agora={() => AGORA} />);
    const classificacao = await screen.findByRole("table", { name: "Classificação" });
    const linhas = within(classificacao).getAllByRole("row").slice(1).map(l => within(l).getAllByRole("cell").map(c => c.textContent));
    expect(linhas).toEqual([
      ["1º", "beto", "E.E. Afonso Arinos", "2"], ["2º", "ana", "IFTM Paracatu", "1,5"], ["3º", "edu", "IFTM Paracatu", "1,5"],
      ["4º", "davi", "E.E. Afonso Arinos", "0,5"], ["5º", "carla", "", "0"]]);
    expect(within(classificacao).getAllByRole("row").filter(l => l.getAttribute("aria-current") === "true")
      .map(l => l.textContent)).toEqual(["2ºanaIFTM Paracatu1,5"]);
    const escolas = screen.getByRole("table", { name: "Escolas" });
    expect(within(escolas).getAllByRole("row").slice(1).map(l => within(l).getAllByRole("cell").map(c => c.textContent)))
      .toEqual([["1º", "IFTM Paracatu", "2", "3"], ["2º", "E.E. Afonso Arinos", "2", "2,5"]]);
    expect(screen.getByText("Você está em 2º lugar")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Inscrever-me" })).toBeNull();
    const rodada2 = screen.getByRole("region", { name: "Rodada 2" });
    expect(within(rodada2).getAllByRole("listitem").map(i => [i.textContent, i.getAttribute("aria-current")])).toEqual([
      ["Mesa 1: beto x edu, em jogo", null], ["Mesa 2: ana x carla, ana venceu", "true"], ["Folga: davi", null]]);
    expect(screen.getByRole("region", { name: "Rodada 1" })).toBeInTheDocument();
  });
  test("encerrado: mostra o campeão", async () => {
    const { cliente } = await entrar("carla");
    render(<PaginaDoTorneio id="t-encerrado" cliente={cliente} apelido="carla" agora={() => AGORA} />);
    expect(await screen.findByText("Campeão: beto")).toBeInTheDocument();
    expect(screen.getByText("Encerrado")).toBeInTheDocument();
    expect(screen.getByText("Você está em 5º lugar")).toBeInTheDocument();
  });
  test("torneio que não existe: a mensagem da Arena no lugar do carregando", async () => {
    const { cliente } = await entrar("ana");
    render(<PaginaDoTorneio id="nao-tem" cliente={cliente} apelido="ana" agora={() => AGORA} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Torneio não encontrado");
  });
});
