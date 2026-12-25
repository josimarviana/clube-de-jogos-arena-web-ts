// Aula 18: o axe em todas as telas do Clube, e a rota da partida.
import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { Clube, type ArenaDoClube } from "../../app/src/paginas/Clube.tsx";
import { problemas } from "../apoio/acessivel.ts";
import { mesa } from "../apoio/mesa-falsa.ts";

const arena: ArenaDoClube = {
  ranking: async () => [{ posicao: 1, apelido: "ana", elo: 1420, partidas: 10 }],
  perfil: async apelido => ({ apelido, papel: "jogador", escola: "Instituto Buriti Dourado", elo: { damas: 1200 } }),
  cadastrar: async d => ({ apelido: d.apelido, papel: "jogador", elo: {} }),
};
const abrir = (endereco: string, m: ReturnType<typeof mesa> | null = mesa()) =>
  render(<MemoryRouter initialEntries={[endereco]}><Clube arena={arena} {...(m ? { partidas: { cliente: m.cliente, acompanhar: m.acompanhar } } : {})} /></MemoryRouter>);

describe("o axe não acha problemas", () => {
  it("e sabe achar: um botão só com um desenho não passa", async () => {
    render(<main><h1>Teste</h1><button><svg /></button></main>);
    expect(await problemas()).toEqual(["button-name: button"]);
  });
  it.each([
    ["o início", "/", "Clube de Jogos"],
    ["o ranking", "/ranking", "ana (1420)"],
    ["o cadastro", "/cadastro", "E-mail"],
    ["o perfil", "/jogadores/ana", "Instituto Buriti Dourado"],
    ["a página não encontrada", "/rankin", "Voltar ao início"],
    ["a partida", "/partidas/p1", "Sua vez"],
  ])("%s", async (_nome, endereco, texto) => {
    abrir(endereco);
    expect((await screen.findAllByText(texto, { exact: false })).length).toBeGreaterThan(0);
    expect(await problemas()).toEqual([]);
  });
  it("o cadastro com os erros na tela", async () => {
    abrir("/cadastro");
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar" }));
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
    expect(await problemas()).toEqual([]);
  });
  it("a partida com um aviso, e a partida terminada", async () => {
    const m = mesa();
    abrir("/partidas/p1", m);
    await userEvent.click(await screen.findByRole("button", { name: "peça branca na casa 24" }));
    await userEvent.click(screen.getByRole("button", { name: "casa 14, vazia" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(await problemas()).toEqual([]);
    await m.termina();
    expect(screen.getByRole("status")).toHaveTextContent("Você venceu");
    expect(await problemas()).toEqual([]);
  });
});

describe("a partida no site", () => {
  it("tem o endereço dela, com o título na página e na aba", async () => {
    const m = mesa();
    abrir("/partidas/p1", m);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Partida p1");
    expect(document.title).toBe("Partida p1 · Arena do Córrego Rico");
    await waitFor(() => expect(m.cliente.partida).toHaveBeenCalledWith("p1"));
  });
  it("sem as partidas, o Clube da aula 17 continua igual", () => {
    abrir("/partidas/p1", null);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Página não encontrada");
  });
});
