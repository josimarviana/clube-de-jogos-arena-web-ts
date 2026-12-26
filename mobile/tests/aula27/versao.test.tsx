// Aula 27: a versão instalada, a publicada e a porta que só se fecha quando não tem jeito.
import { describe, expect, jest, test } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PortaDeVersao } from "../../src/PortaDeVersao.tsx";
import { buscarVersoes, situacaoDaVersao } from "../../src/versao.ts";

describe("a situação da versão", () => {
  test.each([
    ["0.8.0", "0.8.0", "0.7.0", "em-dia"],
    ["0.7.0", "0.8.0", "0.7.0", "tem-nova"],               // a mínima ainda serve
    ["0.6.9", "0.8.0", "0.7.0", "precisa-atualizar"],
    ["0.9.0", "0.10.0", "0.9.0", "tem-nova"],              // 10 vem depois de 9
    ["0.10.0", "0.10.0", "0.9.0", "em-dia"],
    ["0.9.9", "1.0.0", "0.10.0", "precisa-atualizar"],
    ["1.0.0", "1.0.1", "1.0.0", "tem-nova"],
    ["2.0.0", "1.9.9", "1.0.0", "em-dia"],                 // a de quem está desenvolvendo
  ])("%s, com a atual %s e a mínima %s: %s", (instalada, atual, minima, esperada) => {
    expect(situacaoDaVersao(instalada, { atual, minima })).toBe(esperada);
  });
  test.each([[null], [undefined], ["<html>"], [{}], [{ atual: "0.9.0" }], [{ atual: 9, minima: 9 }], [{ atual: "nova", minima: "9" }]])(
    "uma resposta estranha não fecha o app: %j", publicado => {
      expect(situacaoDaVersao("0.7.0", publicado)).toBe("em-dia");
    });
});

test("o que o clube publicou não fecha a porta da versão que ele mesmo entrega", () => {
  const ler = (caminho: string) => JSON.parse(readFileSync(join(__dirname, "../../..", caminho), "utf8"));
  expect(situacaoDaVersao(ler("mobile/app.json").expo.version, ler("app/public/versoes.json"))).toBe("em-dia");
});

describe("buscar", () => {
  test("pede o arquivo no servidor da Arena, fora da API", async () => {
    const buscar = jest.fn(async (_: string) => ({ ok: true, status: 200, json: async () => ({ atual: "0.8.0", minima: "0.7.0" }) }));
    expect(await buscarVersoes("https://clube.exemplo.test/api/v1", buscar as unknown as typeof fetch)).toEqual({ atual: "0.8.0", minima: "0.7.0" });
    expect(buscar.mock.calls[0]![0]).toBe("https://clube.exemplo.test/versoes.json");
  });
  test("um 404 é uma falha, e não uma versão", async () => {
    const buscar = async () => ({ ok: false, status: 404, json: async () => ({ atual: "9.0.0", minima: "9.0.0" }) });
    await expect(buscarVersoes("https://clube.exemplo.test/api/v1", buscar as unknown as typeof fetch)).rejects.toThrow();
  });
});

describe("a porta", () => {
  const abrir = async (buscar: () => Promise<unknown>) => {
    const aoAtualizar = jest.fn();
    await render(<PortaDeVersao instalada="0.7.0" buscar={buscar} aoAtualizar={aoAtualizar}><Text>As partidas</Text></PortaDeVersao>);
    return aoAtualizar;
  };
  test("ninguém espera a resposta para jogar", async () => {
    await abrir(() => new Promise(() => {}));
    expect(screen.getByText("As partidas")).toBeTruthy();
  });
  test("sem rede, o app abre do mesmo jeito", async () => {
    await abrir(() => Promise.reject(new TypeError("Network request failed")));
    expect(screen.getByText("As partidas")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
  test("a versão nova é um convite: dá para jogar e dá para dispensar", async () => {
    const aoAtualizar = await abrir(async () => ({ atual: "0.8.0", minima: "0.7.0" }));
    await screen.findByText("Há uma versão nova do app.");
    expect(screen.getByText("As partidas")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Ver como atualizar" }));
    expect(aoAtualizar).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole("button", { name: "Agora não" }));
    expect(screen.queryByText("Há uma versão nova do app.")).toBeNull();
    expect(screen.getByText("As partidas")).toBeTruthy();
  });
  test("abaixo da mínima, a porta se fecha e diz o que fazer", async () => {
    const aoAtualizar = await abrir(async () => ({ atual: "0.9.0", minima: "0.8.0" }));
    await screen.findByRole("header", { name: "Atualize o app" });
    expect(screen.queryByText("As partidas")).toBeNull();
    expect(screen.queryByRole("button", { name: "Agora não" })).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Ver como atualizar" }));
    expect(aoAtualizar).toHaveBeenCalledTimes(1);
  });
  test("pergunta uma vez só, ao abrir", async () => {
    const buscar = jest.fn(async () => ({ atual: "0.7.0", minima: "0.7.0" }));
    await render(<PortaDeVersao instalada="0.7.0" buscar={buscar} aoAtualizar={() => {}}><Text>a</Text></PortaDeVersao>);
    await screen.rerender(<PortaDeVersao instalada="0.7.0" buscar={() => buscar()} aoAtualizar={() => {}}><Text>b</Text></PortaDeVersao>);
    await waitFor(() => expect(screen.getByText("b")).toBeTruthy());
    expect(buscar).toHaveBeenCalledTimes(1);
  });
});
