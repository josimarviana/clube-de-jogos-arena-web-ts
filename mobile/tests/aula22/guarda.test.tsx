// Aula 22: o placar volta depois de fechar o app, e o que foi feito sem rede vai quando a rede volta.
import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { AppState, BackHandler } from "react-native";
import type { EnvioDeLance, Lance } from "../../../contracts/arena.ts";
import type { Evento, LanceJogado } from "../../../contracts/api.ts";
import { ErroDaArena } from "../../../app/src/rede/cliente.ts";
import { App } from "../../src/App.tsx";
import { emOrdem } from "../../src/guarda/emOrdem.ts";
import { entregarLance, enviarAoVoltar, type LanceNaFila } from "../../src/guarda/entregarLance.ts";
import { guardaNaMemoria, type Guarda } from "../../src/guarda/guarda.ts";
import { CHAVE_DO_MARCADOR, LIMITE_DE_PASSOS, carregarPassos, salvarPassos } from "../../src/guarda/marcadorGuardado.ts";
import { ErroDefinitivo, FilaDeEnvio } from "../../src/guarda/filaDeEnvio.ts";
import { marcar, novoMarcador, type Marcador } from "../../src/truco/marcador.ts";
import { MarcadorDeTruco } from "../../src/truco/MarcadorDeTruco.tsx";

const esperar = (ms: number) => new Promise<void>(ok => setTimeout(ok, ms));

describe("o placar guardado", () => {
  test("sem nada guardado, começa zerado com as regras pedidas", async () => {
    const passos = await carregarPassos(guardaNaMemoria(), { pontosPorMao: 2 });
    expect(passos).toHaveLength(1);
    expect(passos[0]!.pontos).toEqual([0, 0]);
    expect(passos[0]!.valor).toBe(2);
  });
  test("salvar e carregar devolve todos os passos, na ordem", async () => {
    const g = guardaNaMemoria();
    const passos = [novoMarcador()];
    for (const e of [{ tipo: "ganhou", dupla: 1 }, { tipo: "trucar", dupla: 0 }, { tipo: "aceitar", dupla: 1 }] as const) passos.push(marcar(passos.at(-1)!, e));
    await salvarPassos(g, passos);
    expect(JSON.parse(g.dados.get(CHAVE_DO_MARCADOR)!).versao).toBe(1);
    expect(await carregarPassos(g)).toEqual(passos);
  });
  test("guarda só os últimos passos, e o de agora está entre eles", async () => {
    const g = guardaNaMemoria();
    const passos: Marcador[] = Array.from({ length: LIMITE_DE_PASSOS + 30 }, (_, i) => ({ ...novoMarcador(), maos: i }));
    await salvarPassos(g, passos);
    const lidos = await carregarPassos(g);
    expect(lidos).toHaveLength(LIMITE_DE_PASSOS);
    expect(lidos.at(-1)!.maos).toBe(LIMITE_DE_PASSOS + 29);
  });
  const um = novoMarcador();
  test.each([
    ["JSON quebrado", "{"],
    ["null", "null"],
    ["outra versão", JSON.stringify({ versao: 2, passos: [{ ...um, pontos: [5, 0] }] })],
    ["pontos de mais", JSON.stringify({ versao: 1, passos: [{ ...um, pontos: [99, 0] }] })],
    ["pontos que não são números", JSON.stringify({ versao: 1, passos: [{ ...um, pontos: ["3", 0] }] })],
    ["um passo estragado no meio", JSON.stringify({ versao: 1, passos: [um, null, um] })],
    ["lista vazia", JSON.stringify({ versao: 1, passos: [] })],
    ["sem passos", JSON.stringify({ versao: 1 })],
  ])("%s: começa de novo em vez de quebrar", async (_, texto) => {
    expect(await carregarPassos(guardaNaMemoria({ [CHAVE_DO_MARCADOR]: texto }))).toEqual([novoMarcador()]);
  });
});

describe("um pedido de cada vez", () => {
  /** Uma guarda em que a primeira gravação é a mais lenta: sem ordem, ela termina por último e fica valendo. */
  function guardaLenta() {
    const g = guardaNaMemoria();
    let espera = 60;
    return { ...g, setItem: async (c: string, v: string) => { const ms = espera; espera = 0; await esperar(ms); await g.setItem(c, v); } };
  }
  test("a última gravação pedida é a que fica", async () => {
    const g = guardaLenta();
    const ordenada = emOrdem(g);
    await Promise.all([ordenada.setItem("placar", "9 a 7"), ordenada.setItem("placar", "10 a 7")]);
    expect(g.dados.get("placar")).toBe("10 a 7");
  });
  test("quem lê depois de pedir para gravar lê o que gravou", async () => {
    const ordenada = emOrdem(guardaLenta());
    void ordenada.setItem("placar", "9 a 7");
    expect(await ordenada.getItem("placar")).toBe("9 a 7");
  });
  test("um pedido que falha avisa quem pediu e não segura os próximos", async () => {
    const g = guardaNaMemoria();
    const ordenada = emOrdem({ ...g, setItem: async (c, v) => { if (v === "ruim") throw new Error("disco cheio"); await g.setItem(c, v); } });
    await expect(ordenada.setItem("a", "ruim")).rejects.toThrow("disco cheio");
    await ordenada.setItem("a", "bom");
    expect(await ordenada.getItem("a")).toBe("bom");
    await ordenada.removeItem("a");
    expect(await ordenada.getItem("a")).toBeNull();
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

  const guardado = (pontos: readonly [number, number]) =>
    JSON.stringify({ versao: 1, passos: [novoMarcador(), { ...novoMarcador(), pontos, maos: 16 }] });
  const pontosNaGuarda = (g: { dados: Map<string, string> }) => JSON.parse(g.dados.get(CHAVE_DO_MARCADOR)!).passos.at(-1).pontos;

  test("abrir a tela nunca escreve 0 a 0 por cima do que estava guardado", async () => {
    const g = guardaNaMemoria({ [CHAVE_DO_MARCADOR]: guardado([9, 7]) });
    const escritos: string[] = [];
    const lenta: Guarda = {
      ...g,
      getItem: async c => { await esperar(40); return g.getItem(c); },
      setItem: async (c, v) => { escritos.push(v); await g.setItem(c, v); },
    };
    await render(<MarcadorDeTruco pausa={0} guarda={lenta} />);
    expect(await screen.findByTestId("pontos-0")).toHaveTextContent("9");
    for (const v of escritos) expect(JSON.parse(v).passos.at(-1).pontos).toEqual([9, 7]);
    expect(pontosNaGuarda(g)).toEqual([9, 7]);
  });
  test("depois de fechar e abrir, ainda dá para desfazer", async () => {
    const g = guardaNaMemoria();
    const primeira = await render(<MarcadorDeTruco pausa={0} guarda={g} />);
    await fireEvent.press(await screen.findByLabelText("Nós: ganhou a mão"));
    await fireEvent.press(screen.getByLabelText("Eles: ganhou a mão"));
    await primeira.unmount();
    await render(<MarcadorDeTruco pausa={0} guarda={g} />);
    await fireEvent.press(await screen.findByLabelText("Desfazer"));
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("1");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("0");
    expect(pontosNaGuarda(g)).toEqual([1, 0]);
  });
  test("se não der para gravar, conta do mesmo jeito e avisa; quando volta a gravar, o aviso sai", async () => {
    const g = guardaNaMemoria();
    let cheio = true;
    await render(<MarcadorDeTruco pausa={0} guarda={{ ...g, setItem: async (c, v) => { if (cheio) throw new Error("disco cheio"); await g.setItem(c, v); } }} />);
    await fireEvent.press(await screen.findByLabelText("Nós: ganhou a mão"));
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("1");
    expect(await screen.findByRole("alert")).toHaveTextContent("O placar não está sendo guardado neste celular.");
    cheio = false;
    await fireEvent.press(screen.getByLabelText("Nós: ganhou a mão"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(pontosNaGuarda(g)).toEqual([2, 0]);
  });
  test("se não der para ler, avisa e não escreve por cima do que pode estar lá", async () => {
    const g = guardaNaMemoria({ [CHAVE_DO_MARCADOR]: guardado([9, 7]) });
    await render(<MarcadorDeTruco pausa={0} guarda={{ ...g, getItem: async () => { throw new Error("não leu"); } }} />);
    await fireEvent.press(await screen.findByLabelText("Eles: ganhou a mão"));
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("1");
    expect(screen.getByRole("alert")).toHaveTextContent("O placar não está sendo guardado neste celular.");
    expect(pontosNaGuarda(g)).toEqual([9, 7]);
  });
});

describe("no app", () => {
  afterEach(() => { jest.restoreAllMocks(); });
  type Ouvinte = Parameters<typeof BackHandler.addEventListener>[1];
  test("voltar à lista no meio da partida e abrir o marcador de novo: o placar está lá", async () => {
    const inscritos = new Set<Ouvinte>();
    jest.spyOn(BackHandler, "addEventListener").mockImplementation((_, f) => {
      inscritos.add(f);
      return { remove: () => { inscritos.delete(f); } };
    });
    const naoUsa = async () => { throw new Error("o marcador não fala com a Arena"); };
    const g = guardaNaMemoria({ [CHAVE_DO_MARCADOR]: JSON.stringify({ versao: 1, passos: [{ ...novoMarcador(), pontos: [9, 7], maos: 16 }] }) });
    await render(<App cliente={{ partidas: async () => [], partida: naoUsa, jogar: naoUsa }} guarda={g} />);
    await fireEvent.press(await screen.findByRole("button", { name: "Marcador de truco" }));
    await fireEvent.press(await screen.findByLabelText("Nós: ganhou a mão"));
    expect(screen.getByTestId("pontos-0")).toHaveTextContent("10");
    await act(async () => { [...inscritos].reverse().some(f => f({} as never)); });
    await fireEvent.press(await screen.findByRole("button", { name: "Marcador de truco" }));
    expect(await screen.findByTestId("pontos-0")).toHaveTextContent("10");
    expect(screen.getByTestId("pontos-1")).toHaveTextContent("7");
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

describe("o lance que ficou na fila", () => {
  const lance: Lance = { jogo: "damas", de: 22, para: 18 };
  const item: LanceNaFila = { partida: "p1", envio: { numero: 7, lance } };
  const recusa = (type: string, status: number, title = "Recusado") => new ErroDaArena({ type, title, status });
  const registrado = (numero: number, l: Lance): LanceJogado => ({ numero, assento: 0, lance: l, em: "2026-12-25T20:00:00Z" });
  const evento: Evento = { tipo: "lance", partida: "p1", numero: 9 };
  const arena = (erro: Error | null, jogados: LanceJogado[] = []) => ({
    jogar: jest.fn(async (_partida: string, _envio: EnvioDeLance) => { if (erro) throw erro; return evento; }),
    lances: jest.fn(async (_partida: string) => jogados),
  });

  test("a Arena aceitou: entregue, sem perguntar mais nada", async () => {
    const a = arena(null);
    await entregarLance(a)(item);
    expect(a.jogar).toHaveBeenCalledWith("p1", { numero: 7, lance });
    expect(a.lances).not.toHaveBeenCalled();
  });
  test.each([
    ["o número está ocupado", "/erros/numero-ocupado"],
    ["o lance acabou a partida", "/erros/partida-encerrada"],
  ])("a resposta tinha se perdido e %s: é o mesmo lance, está entregue", async (_, type) => {
    const a = arena(recusa(type, 409), [
      registrado(6, { jogo: "damas", de: 9, para: 14 }),
      registrado(7, { jogo: "damas", de: 22, para: 18, captura: false, texto: "22-18" }),
    ]);
    await expect(entregarLance(a)(item)).resolves.toBeUndefined();
    expect(a.lances).toHaveBeenCalledWith("p1");
  });
  test("outro lance ocupou o número: vale o da Arena, e o da fila é descartado", async () => {
    const a = arena(recusa("/erros/numero-ocupado", 409, "Número ocupado"), [registrado(7, { jogo: "damas", de: 23, para: 19, texto: "23-19" })]);
    const promessa = entregarLance(a)(item);
    await expect(promessa).rejects.toBeInstanceOf(ErroDefinitivo);
    await expect(promessa).rejects.toThrow("Número ocupado");
  });
  test("a partida acabou sem o lance: descartado", async () => {
    await expect(entregarLance(arena(recusa("/erros/partida-encerrada", 409), [registrado(6, lance)]))(item)).rejects.toBeInstanceOf(ErroDefinitivo);
  });
  test("lance ilegal: descartado", async () => {
    await expect(entregarLance(arena(recusa("/erros/lance-ilegal", 422)))(item)).rejects.toBeInstanceOf(ErroDefinitivo);
  });
  test.each([
    ["sem rede", new TypeError("Network request failed")],
    ["a sessão acabou", recusa("about:blank", 401)],
    ["a Arena quebrou", recusa("/erros/interno", 500)],
  ])("%s: o lance continua na fila", async (_, erro) => {
    const fila = await FilaDeEnvio.abrir<LanceNaFila>(guardaNaMemoria(), "fila", entregarLance(arena(erro)));
    await fila.adicionar(item);
    expect(await fila.enviarPendentes()).toEqual({ enviados: 0, descartados: [] });
    expect(fila.pendentes).toEqual([item]);
  });
});

describe("quando tentar de novo", () => {
  afterEach(() => { jest.restoreAllMocks(); });
  test("ao abrir e a cada volta do app para a frente, até parar de escutar", async () => {
    type Ouvinte = (estado: "active" | "background" | "inactive") => void;
    const ouvintes = new Set<Ouvinte>();
    jest.spyOn(AppState, "addEventListener").mockImplementation(((_: string, f: Ouvinte) => {
      ouvintes.add(f);
      return { remove: () => { ouvintes.delete(f); } };
    }) as never);
    const avisar = (estado: "active" | "background") => { for (const f of ouvintes) f(estado); };
    let rede = false;
    let tentativas = 0;
    const fila = await FilaDeEnvio.abrir<string>(guardaNaMemoria({ fila: JSON.stringify(["22-18"]) }), "fila",
      async () => { tentativas++; if (!rede) throw new Error("sem rede"); });
    const parar = enviarAoVoltar(fila);
    await esperar(5);
    expect(tentativas).toBe(1);
    avisar("background");
    await esperar(5);
    expect(tentativas).toBe(1);
    rede = true;
    avisar("active");
    await esperar(5);
    expect(fila.pendentes).toEqual([]);
    parar();
    expect(ouvintes.size).toBe(0);
  });
});
