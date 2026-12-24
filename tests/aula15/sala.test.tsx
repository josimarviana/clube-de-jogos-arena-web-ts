// Aula 15: compor componentes e desenhar listas.
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SalaDeEspera } from "../../app/src/componentes/SalaDeEspera.tsx";
import type { Jogador } from "../../contracts/api.ts";

const jogador = (apelido: string): Jogador => ({ apelido, papel: "jogador", elo: { damas: 1200 } });
const [ana, bruno, carla, dani] = ["ana", "bruno", "carla", "dani"].map(jogador) as [Jogador, Jogador, Jogador, Jogador];
const sala = (jogadores: Jogador[], aoConvidar: (a: string, r: string) => void = () => {}) =>
  <SalaDeEspera jogadores={jogadores} meuApelido="carla" aoConvidar={aoConvidar} />;

const nomes = () => screen.queryAllByRole("heading", { level: 2 }).map(h => h.textContent);
const recado = (apelido: string) => screen.getByRole<HTMLInputElement>("textbox", { name: "Recado para " + apelido });

describe("a sala de espera", () => {
  it("um cartão por pessoa, em ordem alfabética", () => {
    render(sala([dani, carla, bruno]));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sala de espera");
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(nomes()).toEqual(["bruno", "carla", "dani"]);
  });
  it("diz quantos estão, no singular e no plural", () => {
    const { rerender } = render(sala([carla]));
    expect(screen.getByText("1 jogador na sala")).toBeInTheDocument();
    rerender(sala([carla, dani]));
    expect(screen.getByText("2 jogadores na sala")).toBeInTheDocument();
  });
  it("convida a pessoa do cartão, com o recado", async () => {
    const aoConvidar = vi.fn();
    render(sala([bruno, carla, dani], aoConvidar));
    await userEvent.type(recado("dani"), "  Damas às 15h? ");
    await userEvent.click(screen.getByRole("button", { name: "Convidar dani" }));
    expect(aoConvidar).toHaveBeenCalledExactlyOnceWith("dani", "Damas às 15h?");
  });
  it("no meu cartão está escrito Você, e não há convite", () => {
    render(sala([carla, dani]));
    const meu = screen.getAllByRole("article")[0]!;
    expect(within(meu).getByText("Você")).toBeInTheDocument();
    expect(within(meu).queryByRole("button")).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});

describe("a sala nos limites", () => {
  it("vazia, avisa e não deixa uma lista vazia", () => {
    const { container } = render(sala([]));
    expect(screen.getByText("Ninguém na sala ainda.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
    expect(container).not.toHaveTextContent("0");
  });
  it("quando alguém entra antes, o recado e o foco continuam com a mesma pessoa", async () => {
    const { rerender } = render(sala([carla, dani]));
    await userEvent.type(recado("dani"), "Vamos?");
    rerender(sala([carla, dani, bruno]));
    expect(recado("dani")).toHaveValue("Vamos?");
    expect(recado("dani")).toHaveFocus();
    expect(recado("bruno")).toHaveValue("");
  });
  it("quando alguém sai, o recado dele não passa para o vizinho", async () => {
    const { rerender } = render(sala([ana, bruno, carla]));
    await userEvent.type(recado("ana"), "Só para a Ana");
    rerender(sala([bruno, carla]));
    expect(recado("bruno")).toHaveValue("");
  });
  it("convite sem recado também vale", async () => {
    const aoConvidar = vi.fn();
    render(sala([carla, dani], aoConvidar));
    await userEvent.click(screen.getByRole("button", { name: "Convidar dani" }));
    expect(aoConvidar).toHaveBeenCalledExactlyOnceWith("dani", "");
  });
  it("não mexe na lista que recebeu", () => {
    const jogadores = [dani, carla, bruno];
    render(sala(jogadores));
    expect(jogadores).toEqual([dani, carla, bruno]);
  });
});
