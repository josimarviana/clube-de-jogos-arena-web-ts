// Aula 28: o mesmo torneio no celular, com o mesmo cliente e a mesma Arena de mentira do site.
import { describe, expect, test } from "@jest/globals";
import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { ClienteArena } from "../../../app/src/rede/cliente.ts";
import { TelaDoTorneio } from "../../src/TelaDoTorneio.tsx";
import { arenaDeTorneio, BASE_DO_TORNEIO } from "../../../tests/apoio/torneio-falso.ts";

const AGORA = new Date("2026-12-15T12:00:00Z");

async function entrar(apelido: string) {
  const arena = arenaDeTorneio(AGORA);
  const cliente = new ClienteArena(BASE_DO_TORNEIO, { fetch: arena.fetch });
  await cliente.entrar(apelido, "segredo");
  return { arena, cliente };
}
const altura = (el: { props: { style?: unknown } }) => {
  const s = (StyleSheet.flatten(el.props.style as never) ?? {}) as { minHeight?: number; height?: number };
  return Math.max(s.minHeight ?? 0, s.height ?? 0);
};

describe("a tela do torneio", () => {
  test("nas inscrições: estado, inscritos e o botão de 48 que inscreve", async () => {
    const { arena, cliente } = await entrar("davi");
    await render(<TelaDoTorneio id="t-aberto" cliente={cliente} apelido="davi" agora={() => AGORA} />);
    expect(await screen.findByRole("header", { name: "Copa da Primavera" })).toBeTruthy();
    expect(screen.getByText("Inscrições abertas")).toBeTruthy();
    expect(screen.getByText("3 inscritos")).toBeTruthy();
    const botao = screen.getByRole("button", { name: "Inscrever-me" });
    expect(altura(botao)).toBeGreaterThanOrEqual(48);
    await fireEvent.press(botao);
    expect(await screen.findByText("4 inscritos")).toBeTruthy();
    expect(screen.getByText("Você está inscrito")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Inscrever-me" })).toBeNull();
    expect(arena.pedidos.filter(p => p.metodo === "POST" && p.caminho.endsWith("/inscricoes"))).toHaveLength(1);
  });
  test("inscrições fechadas no meio do caminho: aparece o erro da Arena", async () => {
    const { arena, cliente } = await entrar("davi");
    await render(<TelaDoTorneio id="t-aberto" cliente={cliente} apelido="davi" agora={() => AGORA} />);
    const botao = await screen.findByRole("button", { name: "Inscrever-me" });
    arena.fechar("t-aberto");
    await fireEvent.press(botao);
    expect(await screen.findByText("Inscrições encerradas")).toBeTruthy();
  });
  test("em andamento: classificação, escolas e rodadas, com a partida de quem olha", async () => {
    const { cliente } = await entrar("ana");
    await render(<TelaDoTorneio id="t-andamento" cliente={cliente} apelido="ana" agora={() => AGORA} />);
    expect(await screen.findByRole("header", { name: "Classificação" })).toBeTruthy();
    for (const t of ["1º beto (E.E. Afonso Arinos): 2 pontos", "2º ana (IFTM Paracatu): 1,5 pontos", "5º carla: 0 pontos",
      "1º IFTM Paracatu: 3 pontos, 2 jogadores", "Você está em 2º lugar", "Folga: davi", "Mesa 1: beto x edu, em jogo"]) {
      expect([t, screen.queryByText(t) !== null]).toEqual([t, true]);
    }
    expect(screen.getByRole("header", { name: "Escolas" })).toBeTruthy();
    expect(screen.getByRole("header", { name: "Rodada 1" })).toBeTruthy();
    expect(screen.getByRole("header", { name: "Rodada 2" })).toBeTruthy();
    expect(screen.getByLabelText("Mesa 2: ana x carla, ana venceu, sua partida")).toBeTruthy();
    expect(screen.queryByLabelText("Mesa 1: beto x edu, em jogo, sua partida")).toBeNull();
    expect(screen.queryByRole("button", { name: "Inscrever-me" })).toBeNull();
  });
  test("encerrado: o campeão", async () => {
    const { cliente } = await entrar("carla");
    await render(<TelaDoTorneio id="t-encerrado" cliente={cliente} apelido="carla" agora={() => AGORA} />);
    expect(await screen.findByText("Campeão: beto")).toBeTruthy();
    expect(screen.getByText("Encerrado")).toBeTruthy();
  });
});
