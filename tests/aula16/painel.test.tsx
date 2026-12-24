// Aula 16: o jogo escolhido é estado do painel.
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { PainelDoRanking } from "../../app/src/componentes/PainelDoRanking.tsx";
import type { Jogo } from "../../contracts/arena.ts";

const LIDER: Record<Jogo, string> = { damas: "ana", xadrez: "carla", baralho: "bruno" };
const arena = () => vi.fn(async (jogo: Jogo) => [{ posicao: 1, apelido: LIDER[jogo], elo: 1500, partidas: 10 }]);
const botao = (name: string) => screen.getByRole("button", { name });

describe("o painel do ranking", () => {
  it("tem os três jogos e começa em damas", async () => {
    render(<PainelDoRanking carregar={arena()} />);
    const botoes = within(screen.getByRole("group", { name: "Jogo" })).getAllByRole("button");
    expect(botoes.map(b => [b.textContent, b.getAttribute("aria-pressed")]))
      .toEqual([["Damas", "true"], ["Xadrez", "false"], ["Baralho", "false"]]);
    expect(await screen.findByText("ana (1500)")).toBeInTheDocument();
  });
  it("o clique troca o jogo e o ranking", async () => {
    render(<PainelDoRanking carregar={arena()} />);
    await userEvent.click(botao("Xadrez"));
    expect(botao("Xadrez")).toHaveAttribute("aria-pressed", "true");
    expect(botao("Damas")).toHaveAttribute("aria-pressed", "false");
    expect(await screen.findByText("carla (1500)")).toBeInTheDocument();
    expect(screen.queryByText("ana (1500)")).toBeNull();
  });
  it("até o outro jogo responder, a lista antiga continua na tela", async () => {
    const carregar = (j: Jogo) => j === "damas" ? Promise.resolve([{ posicao: 1, apelido: "ana", elo: 1500, partidas: 10 }]) : new Promise<never>(() => {});
    render(<PainelDoRanking carregar={carregar} />);
    await screen.findByText("ana (1500)");
    await userEvent.click(botao("Xadrez"));
    expect(screen.getByText("ana (1500)")).toBeInTheDocument();
  });
  it("clicar no jogo que já está escolhido não pede de novo", async () => {
    const carregar = arena();
    render(<PainelDoRanking carregar={carregar} />);
    await screen.findByText("ana (1500)");
    await userEvent.click(botao("Damas"));
    expect(carregar).toHaveBeenCalledTimes(1);
  });
  it("cada painel guarda a própria escolha", async () => {
    render(<><PainelDoRanking carregar={arena()} /><PainelDoRanking carregar={arena()} /></>);
    await userEvent.click(screen.getAllByRole("button", { name: "Baralho" })[0]!);
    expect(await screen.findByText("bruno (1500)")).toBeInTheDocument();
    expect(await screen.findByText("ana (1500)")).toBeInTheDocument();
  });
});
