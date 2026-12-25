// Aula 22: o placar volta depois de fechar o app, e o que foi feito sem rede vai quando a rede volta.
import { describe, expect, test } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { guardaNaMemoria } from "../../src/guarda/guarda.ts";
import { CHAVE_DO_MARCADOR, carregarMarcador, salvarMarcador } from "../../src/guarda/marcadorGuardado.ts";
import { ErroDefinitivo, FilaDeEnvio } from "../../src/guarda/filaDeEnvio.ts";
import { marcar, novoMarcador } from "../../src/truco/marcador.ts";
import { MarcadorDeTruco } from "../../src/truco/MarcadorDeTruco.tsx";

describe("o placar guardado", () => {
  test("sem nada guardado, começa zerado com as regras pedidas", async () => {
    const m = await carregarMarcador(guardaNaMemoria(), { pontosPorMao: 2 });
    expect(m.pontos).toEqual([0, 0]);
    expect(m.valor).toBe(2);
  });
  test("salvar e carregar devolve o mesmo marcador", async () => {
    const g = guardaNaMemoria();
    const m = marcar(marcar(marcar(novoMarcador(), { tipo: "ganhou", dupla: 1 }), { tipo: "trucar", dupla: 0 }), { tipo: "aceitar", dupla: 1 });
    await salvarMarcador(g, m);
    expect(JSON.parse(g.dados.get(CHAVE_DO_MARCADOR)!).versao).toBe(1);
    expect(await carregarMarcador(g)).toEqual(m);
  });
  test.each([
    ["JSON quebrado", "{"],
    ["outra versão", JSON.stringify({ versao: 2, marcador: novoMarcador() })],
    ["pontos de mais", JSON.stringify({ versao: 1, marcador: { ...novoMarcador(), pontos: [99, 0] } })],
    ["pontos que não são números", JSON.stringify({ versao: 1, marcador: { ...novoMarcador(), pontos: ["3", 0] } })],
    ["sem marcador", JSON.stringify({ versao: 1 })],
  ])("%s: começa de novo em vez de quebrar", async (_, texto) => {
    const m = await carregarMarcador(guardaNaMemoria({ [CHAVE_DO_MARCADOR]: texto }));
    expect(m).toEqual(novoMarcador());
  });
});

describe("a tela com a guarda", () => {
  test("o placar volta depois de fechar e abrir o app", async () => {
    const g = guardaNaMemoria();
    const primeira = await render(<MarcadorDeTruco pausa={0} guarda={g} />);
    await fireEvent.press(await screen.findByLabelText("Nós: ganhou a mão"));
    await fireEvent.press(screen.getByLabelText("Eles: Truco!"));
    await fireEvent.press(screen.getByLabelText("Nós: aceitar"));
    await fireEvent.press(screen.getByLabelText("Eles: ganhou a mão"));
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("3");
    await primeira.unmount();

    await render(<MarcadorDeTruco pausa={0} guarda={g} />);
    expect(await screen.findByTestId("pontos-1")).toHaveTextContent("3");
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("1");
  });
  test("mostra Carregando... enquanto a guarda não responde", async () => {
    let soltar = (_: string | null) => {};
    const lenta = { ...guardaNaMemoria(), getItem: () => new Promise<string | null>(ok => { soltar = ok; }) };
    await render(<MarcadorDeTruco pausa={0} guarda={lenta} />);
    expect(screen.getByText("Carregando...")).toBeTruthy();
    soltar(null);
    expect(await screen.findByTestId("pontos-0")).toHaveTextContent("0");
  });
  test("o pedido de truco no ar também volta", async () => {
    const g = guardaNaMemoria();
    const primeira = await render(<MarcadorDeTruco pausa={0} guarda={g} />);
    await fireEvent.press(await screen.findByLabelText("Nós: Truco!"));
    await primeira.unmount();
    await render(<MarcadorDeTruco pausa={0} guarda={g} />);
    expect(await screen.findByTestId("valor")).toHaveTextContent("Truco! Esperando resposta");
  });
});

describe("a fila de envio", () => {
  const semRede = async () => { throw new Error("sem rede"); };
  test("guarda o que não foi, e o app fechado não perde nada", async () => {
    const g = guardaNaMemoria();
    const fila = await FilaDeEnvio.abrir<string>(g, "fila", semRede);
    expect(fila.pendentes).toEqual([]);
    await fila.adicionar("a");
    await fila.adicionar("b");
    await fila.adicionar("c");
    expect(await fila.enviarPendentes()).toEqual({ enviados: 0, descartados: [] });
    const reaberta = await FilaDeEnvio.abrir<string>(g, "fila", semRede);
    expect(reaberta.pendentes).toEqual(["a", "b", "c"]);
  });
  test("com rede, manda tudo em ordem e esvazia a guarda", async () => {
    const g = guardaNaMemoria({ fila: JSON.stringify(["a", "b", "c"]) });
    const foram: string[] = [];
    const fila = await FilaDeEnvio.abrir<string>(g, "fila", async x => { foram.push(x); });
    expect(await fila.enviarPendentes()).toEqual({ enviados: 3, descartados: [] });
    expect(foram).toEqual(["a", "b", "c"]);
    expect((await FilaDeEnvio.abrir<string>(g, "fila", semRede)).pendentes).toEqual([]);
  });
  test("a rede cai no meio: o que foi não vai de novo", async () => {
    const g = guardaNaMemoria();
    const foram: string[] = [];
    let rede = true;
    const fila = await FilaDeEnvio.abrir<string>(g, "fila", async x => {
      if (!rede) throw new Error("sem rede");
      foram.push(x);
      if (x === "a") rede = false;
    });
    for (const x of ["a", "b", "c"]) await fila.adicionar(x);
    expect((await fila.enviarPendentes()).enviados).toBe(1);
    expect(fila.pendentes).toEqual(["b", "c"]);
    rede = true;
    await fila.enviarPendentes();
    expect(foram).toEqual(["a", "b", "c"]);
  });
  test("o que a Arena recusou sai da fila e o resto segue", async () => {
    const g = guardaNaMemoria();
    const fila = await FilaDeEnvio.abrir<string>(g, "fila", async x => { if (x === "b") throw new ErroDefinitivo("lance ilegal"); });
    for (const x of ["a", "b", "c"]) await fila.adicionar(x);
    expect(await fila.enviarPendentes()).toEqual({ enviados: 2, descartados: ["b"] });
    expect(fila.pendentes).toEqual([]);
  });
  test("duas chamadas ao mesmo tempo não mandam nada duas vezes", async () => {
    const foram: string[] = [];
    const fila = await FilaDeEnvio.abrir<string>(guardaNaMemoria(), "fila", async x => {
      await new Promise(ok => setTimeout(ok, 5));
      foram.push(x);
    });
    for (const x of ["a", "b", "c"]) await fila.adicionar(x);
    await Promise.all([fila.enviarPendentes(), fila.enviarPendentes()]);
    expect(foram).toEqual(["a", "b", "c"]);
  });
});
