// Aula 25: o que o leitor de tela ouve sem procurar, e o outro jeito de jogar.
import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { AccessibilityInfo, Platform } from "react-native";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { EnvioDeLance, EstadoDamas, LanceDamas } from "../../../contracts/arena.ts";
import type { Evento, Partida } from "../../../contracts/api.ts";
import { Anunciado } from "../../src/acessivel/Anunciado.tsx";
import { LancesPossiveis, nomeDoLance } from "../../src/acessivel/LancesPossiveis.tsx";
import type { Recado } from "../../src/guarda/correio.ts";
import { TelaDaPartida } from "../../src/TelaDaPartida.tsx";
import { MarcadorDeTruco } from "../../src/truco/MarcadorDeTruco.tsx";

const inicial: EstadoDamas = { jogo: "damas", vez: 0,
  tabuleiro: [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."] };
const partida: Partida = { id: "p1", jogo: "damas", numero: 0, estado: inicial, meuAssento: 0,
  assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "carla" }], situacao: { terminou: false, vencedores: [] } };
const daCarla: Partida = { ...partida, estado: { ...inicial, vez: 1 } };
const lance = (de: number, para: number): LanceDamas => ({ jogo: "damas", de, para });
const evento = (numero: number, l: LanceDamas): Evento =>
  ({ numero, tipo: "lance", lance: { numero, assento: (numero + 1) % 2, lance: l } } as unknown as Evento);

let falas: [texto: string, naFila: boolean][] = [];
beforeEach(() => {
  falas = [];
  jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions")
    .mockImplementation((texto, { queue }) => { falas.push([texto, queue ?? false]); });
});
afterEach(() => { jest.restoreAllMocks(); });
const no = (sistema: "ios" | "android") => { jest.replaceProperty(Platform, "OS", sistema as never); };

describe("o texto anunciado", () => {
  test("no iPhone, fala o que mudou, uma vez, na fila", async () => {
    no("ios");
    const { rerender } = await render(<Anunciado jaNaTela>Vez do adversário</Anunciado>);
    expect(falas).toEqual([]);
    await rerender(<Anunciado jaNaTela>Sua vez</Anunciado>);
    await rerender(<Anunciado jaNaTela>Sua vez</Anunciado>);
    expect(falas).toEqual([["Sua vez", true]]);
  });
  test("o que aparece depois é falado ao aparecer, e o urgente passa na frente", async () => {
    no("ios");
    await render(<Anunciado urgente>Lance recusado</Anunciado>);
    expect(falas).toEqual([["Lance recusado", false]]);
  });
  test("no Android, quem fala é a região viva, e só ela", async () => {
    no("android");
    const { rerender } = await render(<Anunciado testID="t">Um</Anunciado>);
    await rerender(<Anunciado testID="t">Dois</Anunciado>);
    expect(falas).toEqual([]);
    expect(screen.getByTestId("t").props.accessibilityLiveRegion).toBe("polite");
    await rerender(<Anunciado testID="t" urgente>Três</Anunciado>);
    expect(screen.getByTestId("t").props.accessibilityLiveRegion).toBe("assertive");
  });
});

describe("a partida conta o que aconteceu", () => {
  test("o lance da Carla é falado, e depois a vez", async () => {
    no("ios");
    let atual = { ...daCarla, numero: 1, ultimoEvento: 1 } as Partida;
    let ouvir: (e: Evento) => void = () => {};
    const acompanhar = (_id: string, aoEvento: (e: Evento) => void) => { ouvir = aoEvento; aoEvento(evento(1, lance(22, 18))); return () => {}; };
    await render(<TelaDaPartida id="p1" cliente={{ partida: async () => atual }} acompanhar={acompanhar} />);
    await waitFor(() => expect(screen.getByTestId("ultimo")).toHaveTextContent("Último lance: 22-18"));
    expect(falas).toEqual([]);
    atual = { ...partida, numero: 2, ultimoEvento: 2 } as Partida;
    await act(async () => { ouvir(evento(2, lance(11, 16))); });
    await waitFor(() => expect(screen.getByTestId("situacao")).toHaveTextContent("Sua vez"));
    expect(falas).toEqual([["Último lance: 11-16", true], ["Sua vez", true]]);
  });
  test("a história de quarenta lances não é falada", async () => {
    no("ios");
    const p = { ...partida, numero: 40, ultimoEvento: 40 } as Partida;
    const acompanhar = (_id: string, aoEvento: (e: Evento) => void) => {
      for (let n = 1; n <= 40; n++) setTimeout(() => aoEvento(evento(n, lance(n % 32 + 1, 9))), n);
      return () => {};
    };
    await render(<TelaDaPartida id="p1" cliente={{ partida: async () => p }} acompanhar={acompanhar} />);
    await waitFor(() => expect(screen.getByTestId("ultimo")).toHaveTextContent("Último lance: 9-9"));
    expect(falas).toEqual([]);
  });
  test("a vez e o último lance vêm antes das 32 casas", async () => {
    await render(<TelaDaPartida id="p1" cliente={{ partida: async () => partida }} />);
    await screen.findByLabelText("Tabuleiro");
    const tela = JSON.stringify(screen.toJSON());
    for (const antes of ["ultimo", "situacao"]) {
      expect(tela.indexOf(`"${antes}"`)).toBeGreaterThan(0);
      expect(tela.indexOf(`"${antes}"`)).toBeLessThan(tela.indexOf('"casa-1"'));
    }
  });
  test("a partida e o marcador têm região viva; o erro interrompe", async () => {
    await render(<TelaDaPartida id="p1" cliente={{ partida: async () => partida, jogar: async () => {} }} />);
    expect((await screen.findByTestId("situacao")).props.accessibilityLiveRegion).toBe("polite");
    await fireEvent.press(screen.getByTestId("casa-22"));
    await fireEvent.press(screen.getByTestId("casa-14"));
    expect(screen.getByTestId("erro").props.accessibilityLiveRegion).toBe("assertive");
    await render(<MarcadorDeTruco pausa={0} />);
    expect(screen.getByTestId("valor").props.accessibilityLiveRegion).toBe("polite");
  });
});

describe("os lances possíveis", () => {
  test("cada lance tem um nome por extenso", () => {
    expect(nomeDoLance(lance(22, 18))).toBe("22 para 18");
    expect(nomeDoLance({ ...lance(22, 15), captura: true, paradas: [] })).toBe("22 para 15, captura");
    expect(nomeDoLance({ ...lance(27, 9), captura: true, paradas: [18] })).toBe("27 para 9, captura, passando por 18");
  });
  test("a lista abre e fecha, e o botão diz como ela está", async () => {
    await render(<LancesPossiveis lances={[lance(22, 18), lance(22, 17)]} aoLance={() => {}} />);
    const abrir = screen.getByRole("button", { name: "Lances possíveis: 2" });
    expect(abrir).toBeCollapsed();
    expect(screen.queryByText("22 para 18")).toBeNull();
    await fireEvent.press(abrir);
    expect(abrir).toBeExpanded();
    expect(screen.getAllByRole("button", { name: /^\d+ para \d+/ })).toHaveLength(2);
    await fireEvent.press(abrir);
    expect(screen.queryByText("22 para 18")).toBeNull();
  });
  test("dois caminhos para a mesma casa são dois botões, e vai o escolhido", async () => {
    const pedidos: LanceDamas[] = [];
    const a = { ...lance(27, 11), captura: true, paradas: [18] }, b = { ...lance(27, 11), captura: true, paradas: [20] };
    await render(<LancesPossiveis lances={[a, b]} aoLance={l => pedidos.push(l)} />);
    await fireEvent.press(screen.getByText("Lances possíveis: 2"));
    await fireEvent.press(screen.getByText("27 para 11, captura, passando por 20"));
    expect(pedidos).toEqual([b]);
  });
  test("na partida, um toque joga; depois o botão espera, no mesmo lugar, até a próxima vez", async () => {
    const envios: EnvioDeLance[] = [];
    let avisar: (r: Recado | null) => void = () => {};
    const cliente = { partida: async () => partida,
      jogar: async (_id: string, e: EnvioDeLance) => { envios.push(e); avisar({ tipo: "enviando", lance: e.lance } as Recado); },
      recados: (_id: string, ouvinte: (r: Recado | null) => void) => { avisar = ouvinte; return () => {}; } };
    await render(<TelaDaPartida id="p1" cliente={cliente} />);
    await fireEvent.press(await screen.findByText("Lances possíveis: 7"));
    await fireEvent.press(screen.getByText("22 para 18"));
    expect(envios).toEqual([{ numero: 1, lance: lance(22, 18) }]);
    expect(screen.getByRole("button", { name: "Lances possíveis: espere a sua vez" })).toBeDisabled();
    expect(screen.queryByText("22 para 18")).toBeNull();
    await act(async () => { avisar({ tipo: "recusado", lance: lance(22, 18), motivo: "relógio" } as Recado); });
    expect(screen.getByText("Lances possíveis: 7")).toBeTruthy();
    expect(screen.getByText("22 para 18")).toBeTruthy();                 // quem joga pela lista não abre de novo a cada vez
  });
  test("na vez do outro, o botão espera", async () => {
    await render(<TelaDaPartida id="p1" cliente={{ partida: async () => daCarla, jogar: async () => {} }} />);
    expect(await screen.findByRole("button", { name: "Lances possíveis: espere a sua vez" })).toBeDisabled();
  });
  test("no fim, ou para quem só assiste, não há lista", async () => {
    const jogar = async () => {};
    for (const p of [{ ...partida, situacao: { terminou: true, vencedores: [0] } }, { ...partida, meuAssento: undefined }]) {
      const { unmount } = await render(<TelaDaPartida id="p1" cliente={{ partida: async () => p as Partida, jogar }} />);
      await screen.findByLabelText("Tabuleiro");
      expect(screen.queryByText(/^Lances possíveis/)).toBeNull();
      await unmount();
    }
  });
});
