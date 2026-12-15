// Aula 21: o marcador de truco. As partidas do fixture foram jogadas pelo juiz de truco da Arena;
// o seu marcador tem de chegar ao mesmo placar depois de cada truco, aceite, corrida e mão.
import { describe, expect, test } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { marcar, nomeDoPedido, novoMarcador, proximoPedido, type EventoDoMarcador, type Marcador } from "../../src/truco/marcador.ts";
import { MarcadorDeTruco } from "../../src/truco/MarcadorDeTruco.tsx";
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
    await render(<MarcadorDeTruco />);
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
    await render(<MarcadorDeTruco />);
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
    await render(<MarcadorDeTruco />);
    expect(screen.queryByLabelText("Desfazer")).toBeNull();
    await tocar("Nós: ganhou a mão");
    await tocar("Eles: Truco!");
    await tocar("Desfazer");
    expect(screen.getByTestId("valor")).toHaveTextContent("A mão vale 1");
    await tocar("Desfazer");
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("0");
  });
  test("com outros nomes, até o fim e a nova partida", async () => {
    await render(<MarcadorDeTruco nomes={["Ana e Bia", "Caio e Duda"]} />);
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
});
