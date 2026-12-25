// Aula 21: o marcador de truco. As partidas do fixture foram jogadas pelo juiz de truco da Arena;
// o seu marcador tem de chegar ao mesmo placar depois de cada truco, aceite, corrida e mão.
import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { BackHandler } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { marcar, nomeDoPedido, novoMarcador, proximoPedido, type EventoDoMarcador, type Marcador } from "../../src/truco/marcador.ts";
import { MarcadorDeTruco } from "../../src/truco/MarcadorDeTruco.tsx";
import { App } from "../../src/App";
import { lerFixture } from "../apoio/fixtures.ts";

type Passo = EventoDoMarcador & { pontos: [number, number] };
interface PartidaDoJuiz { regra: string; pontosPorMao: number; maoDe: number; vencedor: 0 | 1; eventos: Passo[] }
const partidas = lerFixture<PartidaDoJuiz[]>("truco-marcador.json");

function aplicar(m: Marcador, ...eventos: EventoDoMarcador[]): Marcador {
  for (const e of eventos) m = marcar(m, e);
  return m;
}
/** Um marcador com o placar já em pontos (cada um abaixo de 12), começando uma mão nova. */
function comPlacar(nos: number, eles: number, regras = {}): Marcador {
  let m = novoMarcador(regras);
  for (let i = 0; i < eles; i++) m = marcar(m, { tipo: "ganhou", dupla: 1 });
  for (let i = 0; i < nos; i++) m = marcar(m, { tipo: "ganhou", dupla: 0 });
  return m;
}

describe("o marcador concorda com o juiz da Arena", () => {
  test.each(partidas.map((p, i) => [i + 1, p] as const))("partida %i do juiz", (_, p) => {
    let m = novoMarcador({ pontosPorMao: p.pontosPorMao, maoDe: p.maoDe });
    p.eventos.forEach(({ pontos, ...e }, n) => {
      const antes = m;
      m = marcar(m, e as EventoDoMarcador);
      expect([n, m === antes ? "recusou" : "aceitou"]).toEqual([n, "aceitou"]);
      expect([n, ...m.pontos]).toEqual([n, ...pontos]);
    });
    expect(m.vencedor).toBe(p.vencedor);
  });
});

describe("as regras do truco", () => {
  test("começa zerado, valendo 1", () => {
    const m = novoMarcador();
    expect(m.pontos).toEqual([0, 0]);
    expect(m.valor).toBe(1);
    expect(m.vencedor).toBeNull();
  });
  test("a escada: truco, seis, nove, doze", () => {
    let m = novoMarcador();
    expect(proximoPedido(m, 0)).toBe(3);
    m = marcar(m, { tipo: "trucar", dupla: 0 });
    expect(m.pedido).toBe(3);
    expect(proximoPedido(m, 0)).toBeNull();          // quem pediu não pede de novo
    expect(proximoPedido(m, 1)).toBe(6);             // os outros podem pedir seis
    m = aplicar(m, { tipo: "trucar", dupla: 1 }, { tipo: "trucar", dupla: 0 }, { tipo: "trucar", dupla: 1 });
    expect([m.valor, m.pedido]).toEqual([9, 12]);
    expect(proximoPedido(m, 0)).toBeNull();          // não há nada acima de doze
    expect(["Truco!", "Seis!", "Nove!", "Doze!"]).toEqual([3, 6, 9, 12].map(nomeDoPedido));
  });
  test("a mesma dupla não truca duas vezes seguidas, e o evento recusado devolve o mesmo objeto", () => {
    const m = marcar(novoMarcador(), { tipo: "trucar", dupla: 0 });
    expect(marcar(m, { tipo: "trucar", dupla: 0 })).toBe(m);
    expect(marcar(m, { tipo: "aceitar", dupla: 0 })).toBe(m);
    expect(marcar(m, { tipo: "ganhou", dupla: 0 })).toBe(m);   // ninguém ganha a mão com pedido no ar
  });
  test("aceitar faz a mão valer o pedido; correr dá o valor de antes", () => {
    const aceito = aplicar(novoMarcador(), { tipo: "trucar", dupla: 0 }, { tipo: "aceitar", dupla: 1 }, { tipo: "ganhou", dupla: 1 });
    expect(aceito.pontos).toEqual([0, 3]);
    const corrido = aplicar(novoMarcador(), { tipo: "trucar", dupla: 0 }, { tipo: "trucar", dupla: 1 }, { tipo: "correr", dupla: 0 });
    expect(corrido.pontos).toEqual([0, 3]);          // correu do seis: os outros levam o truco que já valia
    expect(corrido.valor).toBe(1);                   // e a mão seguinte volta a valer 1
  });
  test("depois de aceitar, quem pediu espera os outros aumentarem", () => {
    const m = aplicar(novoMarcador(), { tipo: "trucar", dupla: 0 }, { tipo: "aceitar", dupla: 1 });
    expect(proximoPedido(m, 0)).toBeNull();
    expect(proximoPedido(m, 1)).toBe(6);
  });
  test("empatou: ninguém pontua e começa outra mão", () => {
    const m = aplicar(novoMarcador(), { tipo: "trucar", dupla: 1 }, { tipo: "aceitar", dupla: 0 }, { tipo: "empatou" });
    expect(m.pontos).toEqual([0, 0]);
    expect(m.valor).toBe(1);
    expect(m.maos).toBe(1);
  });
  test("mão de onze: ninguém truca e só quem tem 11 decide", () => {
    const m = comPlacar(11, 4);
    expect([m.decideOnze, m.semTruco, m.maoDeFerro]).toEqual([0, true, false]);
    expect(proximoPedido(m, 1)).toBeNull();
    expect(marcar(m, { tipo: "trucar", dupla: 1 })).toBe(m);
    expect(marcar(m, { tipo: "aceitar", dupla: 1 })).toBe(m);
    expect(marcar(m, { tipo: "ganhou", dupla: 0 })).toBe(m);
    const jogou = marcar(m, { tipo: "aceitar", dupla: 0 });
    expect(jogou.valor).toBe(3);
    expect(aplicar(jogou, { tipo: "ganhou", dupla: 1 }).pontos).toEqual([11, 7]);
    expect(marcar(m, { tipo: "correr", dupla: 0 }).pontos).toEqual([11, 5]);
  });
  test("mão de ferro: as duas com 11, vale 1 e ninguém truca", () => {
    // eles chegam a 8, nós a 11; nós jogamos a mão de onze e eles a ganham: 11 a 11
    const m = aplicar(comPlacar(11, 8), { tipo: "aceitar", dupla: 0 }, { tipo: "ganhou", dupla: 1 });
    expect(m.pontos).toEqual([11, 11]);
    expect([m.maoDeFerro, m.semTruco, m.decideOnze, m.valor]).toEqual([true, true, null, 1]);
    expect(marcar(m, { tipo: "trucar", dupla: 0 })).toBe(m);
    const fim = marcar(m, { tipo: "ganhou", dupla: 1 });
    expect(fim.pontos).toEqual([11, 12]);
    expect(fim.vencedor).toBe(1);
  });
  test("o placar não passa de 12, e depois do fim nada muda", () => {
    const m = aplicar(comPlacar(10, 0), { tipo: "trucar", dupla: 1 }, { tipo: "trucar", dupla: 0 }, { tipo: "aceitar", dupla: 1 }, { tipo: "ganhou", dupla: 0 });
    expect(m.pontos).toEqual([12, 0]);
    expect(m.vencedor).toBe(0);
    for (const e of [{ tipo: "ganhou", dupla: 1 }, { tipo: "trucar", dupla: 1 }, { tipo: "empatou" }] as EventoDoMarcador[]) expect(marcar(m, e)).toBe(m);
  });
  test("a mão que vale 2 e a mão de dez", () => {
    let m = novoMarcador({ pontosPorMao: 2, maoDe: 10 });
    m = aplicar(m, { tipo: "ganhou", dupla: 0 }, { tipo: "ganhou", dupla: 0 });
    expect(m.pontos).toEqual([4, 0]);
    m = aplicar(m, { tipo: "ganhou", dupla: 0 }, { tipo: "ganhou", dupla: 0 }, { tipo: "ganhou", dupla: 0 });
    expect(m.pontos).toEqual([10, 0]);
    expect(m.decideOnze).toBe(0);
    expect(marcar(m, { tipo: "correr", dupla: 0 }).pontos).toEqual([10, 2]);
  });
  test("sem pedido no ar, ninguém aceita nem corre; com pedido, a mão não empata", () => {
    const m = novoMarcador();
    for (const e of [{ tipo: "aceitar", dupla: 0 }, { tipo: "correr", dupla: 1 }] as EventoDoMarcador[]) expect(marcar(m, e)).toBe(m);
    const pedido = marcar(m, { tipo: "trucar", dupla: 0 });
    expect(marcar(pedido, { tipo: "empatou" })).toBe(pedido);
  });
  test("correr do primeiro truco dá só a mão, e correr do nove dá seis", () => {
    const truco = aplicar(novoMarcador(), { tipo: "trucar", dupla: 0 }, { tipo: "correr", dupla: 1 });
    expect(truco.pontos).toEqual([1, 0]);
    const nove = aplicar(novoMarcador(), { tipo: "trucar", dupla: 0 }, { tipo: "trucar", dupla: 1 }, { tipo: "trucar", dupla: 0 }, { tipo: "correr", dupla: 1 });
    expect(nove.pontos).toEqual([6, 0]);
  });
  test("marcar não muda o marcador de antes", () => {
    const m = novoMarcador();
    const copia = JSON.stringify(m);
    marcar(m, { tipo: "ganhou", dupla: 0 });
    marcar(m, { tipo: "trucar", dupla: 1 });
    expect(JSON.stringify(m)).toBe(copia);
  });
});

describe("a tela do marcador", () => {
  const tocar = (rotulo: string) => fireEvent.press(screen.getByLabelText(rotulo));
  test("conta as mãos e mostra quanto vale", async () => {
    await render(<MarcadorDeTruco pausa={0} />);
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("0");
    expect(screen.getByTestId("valor")).toHaveTextContent("A mão vale 1");
    await tocar("Nós: ganhou a mão");
    await tocar("Nós: ganhou a mão");
    await tocar("Eles: ganhou a mão");
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("2");
    expect(screen.getByLabelText("Nós: 2 pontos")).toBeTruthy();
    expect(screen.getByLabelText("Eles: 1 ponto")).toBeTruthy();
  });
  test("truco, seis e aceite pelos botões", async () => {
    await render(<MarcadorDeTruco pausa={0} />);
    await tocar("Eles: Truco!");
    expect(screen.getByTestId("valor")).toHaveTextContent("Truco! Esperando resposta");
    expect(screen.queryByLabelText("Nós: ganhou a mão")).toBeNull();
    expect(screen.queryByLabelText("Eles: aceitar")).toBeNull();
    await tocar("Nós: Seis!");
    await tocar("Eles: aceitar");
    expect(screen.getByTestId("valor")).toHaveTextContent("A mão vale 6");
    await tocar("Eles: ganhou a mão");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("6");
  });
  test("desfazer volta um passo", async () => {
    await render(<MarcadorDeTruco pausa={0} />);
    expect(screen.queryByLabelText("Desfazer")).toBeNull();
    await tocar("Nós: ganhou a mão");
    await tocar("Eles: Truco!");
    await tocar("Desfazer");
    expect(screen.getByTestId("valor")).toHaveTextContent("A mão vale 1");
    await tocar("Desfazer");
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("0");
  });
  test("com outros nomes, até o fim e a nova partida", async () => {
    await render(<MarcadorDeTruco pausa={0} nomes={["Ana e Bia", "Caio e Duda"]} />);
    await tocar("Ana e Bia: Truco!");
    await tocar("Caio e Duda: Seis!");
    await tocar("Ana e Bia: Nove!");
    await tocar("Caio e Duda: Doze!");
    await tocar("Ana e Bia: aceitar");
    await tocar("Caio e Duda: ganhou a mão");
    expect(screen.getByTestId("valor")).toHaveTextContent("Fim: vitória de Caio e Duda");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("12");
    await tocar("Nova partida");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("0");
  });
  test("a mão de onze e a mão de ferro mudam os botões", async () => {
    await render(<MarcadorDeTruco pausa={0} />);
    for (let i = 0; i < 11; i++) await tocar("Nós: ganhou a mão");
    expect(screen.getByTestId("valor")).toHaveTextContent("Mão de onze");
    for (const some of ["Nós: Truco!", "Eles: Truco!", "Eles: aceitar", "Nós: ganhou a mão", "Empatou"]) expect(screen.queryByLabelText(some)).toBeNull();
    await tocar("Nós: correr");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("1");
    for (let i = 0; i < 10; i++) await tocar("Nós: correr");
    expect(screen.getByTestId("valor")).toHaveTextContent("Mão de ferro: vale 1");
    expect(screen.queryByLabelText("Nós: Truco!")).toBeNull();
    expect(screen.getByLabelText("Eles: ganhou a mão")).toBeTruthy();
  });
  test("empatou: outra mão, e o placar fica", async () => {
    await render(<MarcadorDeTruco pausa={0} />);
    await tocar("Nós: Truco!");
    expect(screen.queryByLabelText("Empatou")).toBeNull();
    await tocar("Eles: aceitar");
    await tocar("Empatou");
    expect(screen.getByTestId("valor")).toHaveTextContent("A mão vale 1");
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("0");
  });
  test("depois do fim, só Nova partida e Desfazer, e a partida que acabou não se perde", async () => {
    await render(<MarcadorDeTruco pausa={0} regras={{ pontosPorMao: 2, meta: 4 }} />);
    await tocar("Eles: ganhou a mão");
    await tocar("Eles: ganhou a mão");
    expect(screen.getByTestId("valor")).toHaveTextContent("Fim: vitória de Eles");
    expect(screen.getAllByRole("button")).toHaveLength(2);
    await tocar("Nova partida");
    expect(screen.getByTestId("valor")).toHaveTextContent("A mão vale 2");      // com as mesmas regras
    await tocar("Desfazer");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("4");
    for (let i = 0; i < 2; i++) await tocar("Desfazer");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("0");
    expect(screen.queryByLabelText("Desfazer")).toBeNull();
  });
});

describe("o dedo que toca duas vezes", () => {
  const tocar = (rotulo: string) => fireEvent.press(screen.getByLabelText(rotulo));
  const esperar = (ms: number) => act(async () => { await new Promise(ok => setTimeout(ok, ms)); });
  test("dois toques rápidos no mesmo botão contam uma mão; passada a pausa, contam outra", async () => {
    await render(<MarcadorDeTruco pausa={400} />);
    await tocar("Nós: ganhou a mão");
    await tocar("Nós: ganhou a mão");
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("1");
    await esperar(450);
    await tocar("Nós: ganhou a mão");
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("2");
  });
  test("o segundo toque não vale no botão que apareceu no lugar do primeiro", async () => {
    await render(<MarcadorDeTruco />);
    await tocar("Nós: Truco!");
    await esperar(450);
    await tocar("Eles: aceitar");
    await tocar("Eles: ganhou a mão");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("0");
    expect(screen.getByTestId("valor")).toHaveTextContent("A mão vale 3");
  });
  test("desfazer duas vezes, rápido, volta um passo só", async () => {
    await render(<MarcadorDeTruco />);
    for (let i = 0; i < 2; i++) { await tocar("Eles: ganhou a mão"); await esperar(450); }
    await tocar("Desfazer");
    await tocar("Desfazer");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("1");
  });
});

describe("o marcador no app", () => {
  afterEach(() => { jest.restoreAllMocks(); });
  type Ouvinte = Parameters<typeof BackHandler.addEventListener>[1];
  test("abre pelo botão embaixo da lista, e o Voltar do celular traz a lista de volta", async () => {
    const inscritos = new Set<Ouvinte>();
    jest.spyOn(BackHandler, "addEventListener").mockImplementation((_, f) => {
      inscritos.add(f);
      return { remove: () => { inscritos.delete(f); } };
    });
    const partidas = jest.fn(async () => []);
    const naoUsa = async () => { throw new Error("o marcador não fala com a Arena"); };
    await render(<App cliente={{ partidas, partida: naoUsa, jogar: naoUsa }} />);
    await fireEvent.press(await screen.findByRole("button", { name: "Marcador de truco" }));
    await tocarNoApp("Nós: ganhou a mão");
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("1");
    let cuidou = false;
    await act(async () => { cuidou = [...inscritos].reverse().some(f => f({} as never)); });
    expect(cuidou).toBe(true);
    expect(await screen.findByRole("button", { name: "Marcador de truco" })).toBeTruthy();
    expect(partidas).toHaveBeenCalledTimes(1);
  });
  const tocarNoApp = async (rotulo: string) => fireEvent.press(await screen.findByLabelText(rotulo));
});
