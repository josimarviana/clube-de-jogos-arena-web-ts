// Aula 23: jogar na Arena pelo celular. O app usa o mesmo cliente do navegador, e o lance que sai do celular
// é o mesmo que sai do navegador.
import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { AppState } from "react-native";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { EnvioDeLance, LanceDamas } from "../../../contracts/arena.ts";
import type { Evento, LanceJogado, Partida } from "../../../contracts/api.ts";
import { ClienteArena, ErroDaArena } from "../../../app/src/rede/cliente.ts";
import { TempoEsgotado } from "../../../app/src/rede/limite.ts";
import { clienteDoApp } from "../../src/clienteDoApp.ts";
import { conectar } from "../../src/conexao.ts";
import { Correio, type Recado } from "../../src/guarda/correio.ts";
import { guardaNaMemoria } from "../../src/guarda/guarda.ts";
import { TelaDaPartida } from "../../src/TelaDaPartida.tsx";
import { TelaDeEntrada } from "../../src/TelaDeEntrada.tsx";
import { pecasDoJuiz, roteiro, servidorDoRoteiro } from "../apoio/servidor-do-roteiro.ts";

/** Um fetch de mentira que anota cada pedido e responde como a Arena. */
function fetchQueAnota() {
  const pedidos: { metodo: string; url: string; cabecalhos: Record<string, string>; corpo: string | null }[] = [];
  const f = async (url: string | URL | Request, init: RequestInit = {}) => {
    const cabecalhos: Record<string, string> = {};
    for (const [k, v] of Object.entries((init.headers ?? {}) as Record<string, string>)) cabecalhos[k.toLowerCase()] = v;
    pedidos.push({ metodo: init.method ?? "GET", url: String(url), cabecalhos, corpo: (init.body as string | undefined) ?? null });
    const corpo = String(url).endsWith("/sessoes") ? { token: "token-da-ana", expira: "2030-01-01T00:00:00Z" }
      : init.body ? JSON.parse(String(init.body)).lance : [];
    return new Response(JSON.stringify(corpo), { status: String(url).endsWith("/lances") ? 201 : 200, headers: { "content-type": "application/json" } });
  };
  return { pedidos, fetch: f as typeof fetch };
}

class SocketFalso {
  static abertos: SocketFalso[] = [];
  url: string;
  onmessage: ((m: MessageEvent) => void) | null = null;
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  fechado = false;
  constructor(url: string) { this.url = url; SocketFalso.abertos.push(this); }
  abrir() { this.onopen?.(); }
  mandar(e: Evento) { this.onmessage?.({ data: JSON.stringify(e) } as MessageEvent); }
  close() { this.fechado = true; this.onclose?.(); }
}

describe("o mesmo cliente do navegador", () => {
  test("conectar devolve um ClienteArena das aulas 12 e 13, não outro", () => {
    const c = conectar("https://arena.exemplo/api/v1", { fetch: fetchQueAnota().fetch });
    expect(c.cliente).toBeInstanceOf(ClienteArena);
  });
  test("o lance que sai do celular é o mesmo que sai do navegador", async () => {
    const lance = { numero: 1, lance: roteiro.lances[0]!.lance };
    const doNavegador = fetchQueAnota();
    const web = new ClienteArena("https://arena.exemplo/api/v1", { fetch: doNavegador.fetch });
    await web.entrar("ana", "senha-da-ana");
    await web.jogar("p1", lance);
    const doCelular = fetchQueAnota();
    const { cliente } = conectar("https://arena.exemplo/api/v1", { fetch: doCelular.fetch });
    await cliente.entrar("ana", "senha-da-ana");
    await cliente.jogar("p1", lance);
    expect(doCelular.pedidos).toEqual(doNavegador.pedidos);
    expect(doCelular.pedidos[1]!.cabecalhos["authorization"]).toBe("Bearer token-da-ana");
  });
  test.each([
    ["https://arena.exemplo/api/v1", "wss://arena.exemplo/ws/partidas/p1"],
    ["http://192.168.0.10:8080/api/v1", "ws://192.168.0.10:8080/ws/partidas/p1"],
  ])("a partida ao vivo de %s abre %s", (base, ws) => {
    SocketFalso.abertos = [];
    const { acompanhar } = conectar(base, { fetch: fetchQueAnota().fetch, WebSocket: SocketFalso as unknown as typeof WebSocket });
    const parar = acompanhar("p1", () => {});
    expect(SocketFalso.abertos.map(s => s.url)).toEqual([ws]);
    parar();
  });
});

describe("a partida no celular", () => {
  test("joga a partida inteira do juiz, de ponta a ponta", async () => {
    const s = servidorDoRoteiro();
    const { unmount } = await render(<TelaDaPartida id="p1" cliente={s.cliente} acompanhar={s.acompanhar} />);
    await screen.findByLabelText("Tabuleiro");
    expect(screen.getByTestId("situacao")).toHaveTextContent("Sua vez");

    for (const passo of roteiro.lances) {
      if (passo.assento === 0) {
        await fireEvent.press(screen.getByTestId("casa-" + passo.lance.de));
        await fireEvent.press(screen.getByTestId("casa-" + passo.lance.para));
      } else {
        await act(async () => s.adversarioJoga());
      }
      await waitFor(() => {
        const pecas = screen.queryAllByTestId(/^peca-\d+$/).map(p => {
          const nome = String(p.props.accessibilityLabel);
          const letra = { "peça branca": "b", "peça preta": "p", "dama branca": "B", "dama preta": "P" }[nome] ?? "?";
          return letra + String(p.props.testID).slice(5);
        }).sort();
        expect(pecas).toEqual(pecasDoJuiz(passo.depois));
      });
      expect(screen.getByTestId("situacao")).toHaveTextContent(passo.depois.vez === 0 ? "Sua vez" : "Vez do adversário");
    }
    const lista = screen.getByLabelText("Lances");
    for (const passo of roteiro.lances) expect(lista).toHaveTextContent(new RegExp(passo.lance.texto!.replace(/[-x]/g, "[-x]")));
    expect(s.enviados).toHaveLength(roteiro.lances.filter(l => l.assento === 0).length);

    await act(async () => s.terminar());
    await waitFor(() => expect(screen.getByTestId("situacao")).toHaveTextContent("Você venceu"));
    await unmount();
    expect(s.parado()).toBe(true);
  });
  test("na vez do adversário, tocar não manda lance", async () => {
    const s = servidorDoRoteiro();
    await render(<TelaDaPartida id="p1" cliente={s.cliente} acompanhar={s.acompanhar} />);
    await screen.findByLabelText("Tabuleiro");
    const primeiro = roteiro.lances[0]!.lance;
    await fireEvent.press(screen.getByTestId("casa-" + primeiro.de));
    await fireEvent.press(screen.getByTestId("casa-" + primeiro.para));
    await waitFor(() => expect(screen.getByTestId("situacao")).toHaveTextContent("Vez do adversário"));
    const segundo = roteiro.lances[2]!.lance;
    await fireEvent.press(screen.getByTestId("casa-" + segundo.de));
    await fireEvent.press(screen.getByTestId("casa-" + segundo.para));
    expect(s.enviados).toHaveLength(1);
  });
  test("com a partida já carregada, mostra na hora e não pede de novo", async () => {
    const s = servidorDoRoteiro();
    const partida = jest.fn(s.cliente.partida);
    const inicial = await s.cliente.partida("p1");
    await render(<TelaDaPartida id="p1" cliente={{ ...s.cliente, partida }} inicial={inicial} />);
    expect(screen.getByLabelText("Tabuleiro")).toBeTruthy();
    expect(screen.queryByText("Carregando...")).toBeNull();
    expect(partida).not.toHaveBeenCalled();
  });
});

/** O AppState do celular, na mão do teste. */
function celular() {
  const inscritos = new Set<(e: string) => void>();
  const espia = jest.spyOn(AppState, "addEventListener").mockImplementation(((_: string, f: (e: string) => void) => {
    inscritos.add(f);
    return { remove: () => { inscritos.delete(f); } };
  }) as unknown as typeof AppState.addEventListener);
  return { mudar: (e: string) => [...inscritos].forEach(f => f(e)), inscritos, devolver: () => espia.mockRestore() };
}
const evento = (numero: number, de = 22, para = 18): Evento => ({
  tipo: "lance", partida: "p1", numero, lance: { numero, assento: ((numero - 1) % 2) as 0 | 1, lance: { jogo: "damas", de, para, texto: `${de}-${para}` }, em: "" },
});
const ligar = (opcoes = {}) => {
  SocketFalso.abertos = [];
  const vistos: number[] = [];
  const ligacoes: boolean[] = [];
  const { acompanhar } = conectar("https://arena.exemplo/api/v1", { WebSocket: SocketFalso as unknown as typeof WebSocket, ...opcoes });
  const parar = acompanhar("p1", e => { vistos.push(e.numero); }, l => { ligacoes.push(l); });
  return { vistos, ligacoes, parar, socket: (i: number) => SocketFalso.abertos[i]! };
};

describe("o app no bolso", () => {
  let c: ReturnType<typeof celular>;
  beforeEach(() => { c = celular(); });
  afterEach(() => { c.devolver(); jest.useRealTimers(); });

  test("em segundo plano fecha a conexão; na volta pede só o que perdeu", () => {
    const { vistos, parar, socket } = ligar();
    socket(0).mandar(evento(1)); socket(0).mandar(evento(2));
    c.mudar("background");
    expect(socket(0).fechado).toBe(true);
    expect(SocketFalso.abertos).toHaveLength(1);
    c.mudar("active");
    expect(SocketFalso.abertos.map(s => s.url.split("/ws")[1])).toEqual(["/partidas/p1", "/partidas/p1?depois=2"]);
    socket(1).mandar(evento(2)); socket(1).mandar(evento(3));
    expect(vistos).toEqual([1, 2, 3]);
    parar();
  });
  test("a passagem por inactive não derruba nada, e dois active seguidos não abrem duas", () => {
    const { parar, socket } = ligar();
    c.mudar("inactive"); c.mudar("active"); c.mudar("active");
    expect(SocketFalso.abertos).toHaveLength(1);
    expect(socket(0).fechado).toBe(false);
    parar();
  });
  test("no bolso, a conexão que já tinha caído não tenta de novo", () => {
    jest.useFakeTimers();
    const { parar, socket } = ligar();
    socket(0).close();
    c.mudar("background");
    jest.advanceTimersByTime(120_000);
    expect(SocketFalso.abertos).toHaveLength(1);
    parar();
  });
  test("depois de parar, o app que volta para a frente não reabre", () => {
    const { parar } = ligar();
    c.mudar("background");
    parar();
    c.mudar("active");
    expect(SocketFalso.abertos).toHaveLength(1);
    expect(c.inscritos.size).toBe(0);
  });
  test("a cada queda, a espera dobra até 30 segundos; quando abre, volta ao começo", () => {
    jest.useFakeTimers();
    const { parar, socket } = ligar({ sortear: () => 1 });
    const esperas: number[] = [];
    const cairEMedir = () => {
      const antes = SocketFalso.abertos.length;
      socket(antes - 1).close();
      let ms = 0;
      while (SocketFalso.abertos.length === antes && ms < 60_000) { jest.advanceTimersByTime(500); ms += 500; }
      esperas.push(ms);
    };
    for (let i = 0; i < 7; i++) cairEMedir();
    expect(esperas).toEqual([1000, 2000, 4000, 8000, 16_000, 30_000, 30_000]);
    socket(7).abrir();
    cairEMedir();
    expect(esperas.at(-1)).toBe(1000);
    parar();
  });
  test("o sorteio espalha as esperas entre a metade e o teto", () => {
    jest.useFakeTimers();
    const { parar, socket } = ligar({ sortear: () => 0 });
    socket(0).close();
    jest.advanceTimersByTime(499);
    expect(SocketFalso.abertos).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(SocketFalso.abertos).toHaveLength(2);
    parar();
  });
  test("conta quando a conexão abre e quando cai, mas não quando o app a fecha", () => {
    const { ligacoes, parar, socket } = ligar();
    socket(0).abrir();
    socket(0).close();
    expect(ligacoes).toEqual([true, false]);
    parar();
    const outra = ligar();
    outra.socket(0).abrir();
    outra.parar();
    expect(outra.ligacoes).toEqual([true]);
  });
  test("um pedido que não responde em 15 segundos falha, em vez de esperar para sempre", async () => {
    jest.useFakeTimers();
    const { cliente } = conectar("https://arena.exemplo/api/v1", { fetch: (() => new Promise(() => {})) as unknown as typeof fetch });
    const resultado = cliente.partida("p1").then(() => "respondeu", (e: Error) => e);
    await jest.advanceTimersByTimeAsync(15_000);
    expect(await Promise.race([resultado, Promise.resolve("ainda esperando")])).toBeInstanceOf(TempoEsgotado);
  });
});

/** Uma partida em que o teste decide a história e conta os pedidos. */
function mesa(jaJogados: number) {
  let n = jaJogados;
  let ouvinte: ((e: Evento) => void) | null = null;
  let ligacao: ((l: boolean) => void) | undefined;
  let terminou = false;
  const partida = jest.fn(async (_id: string): Promise<Partida> => {
    const agora = n;                                        // a resposta conta a posição da hora do pedido
    const fim = terminou;
    await new Promise(ok => setTimeout(ok, 5));
    return { id: "p1", jogo: "damas", numero: agora, ultimoEvento: agora + (fim ? 1 : 0), estado: { ...roteiro.inicial, vez: (agora % 2) as 0 | 1 },
      situacao: { terminou: fim, vencedores: fim ? [1] : [] }, meuAssento: 0, assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "carla" }] };
  });
  const parou = jest.fn();
  const acompanhar = (_id: string, f: (e: Evento) => void, l?: (l: boolean) => void) => {
    ouvinte = f; ligacao = l;
    for (let i = 1; i <= jaJogados; i++) f(evento(i));     // a história toda, como a Arena faz
    return parou;
  };
  return { partida, acompanhar, parou,
    chegar: (quantos: number) => { for (let i = 0; i < quantos; i++) ouvinte!(evento(++n)); },
    acabar: () => { terminou = true; ouvinte!({ tipo: "fim", partida: "p1", numero: n + 1, situacao: { terminou: true, vencedores: [1] } }); },
    rede: (l: boolean) => ligacao!(l) };
}
const passar = (ms = 60) => act(async () => { await new Promise(ok => setTimeout(ok, ms)); });

describe("poucos pedidos", () => {
  test("a história de 40 lances enche a lista sem pedir a partida 40 vezes", async () => {
    const m = mesa(40);
    await render(<TelaDaPartida id="p1" cliente={{ partida: m.partida }} acompanhar={m.acompanhar} />);
    expect(await screen.findByText("40. 22-18")).toBeTruthy();
    await passar();
    expect(m.partida).toHaveBeenCalledTimes(1);
  });
  test("seis eventos de uma vez viram no máximo dois pedidos, e a tela fica com o último", async () => {
    const m = mesa(0);
    await render(<TelaDaPartida id="p1" cliente={{ partida: m.partida }} acompanhar={m.acompanhar} />);
    await screen.findByLabelText("Tabuleiro");
    await act(async () => { m.chegar(2); await new Promise(ok => setTimeout(ok, 1)); m.chegar(4); });
    await passar();
    expect(m.partida.mock.calls.length - 1).toBeLessThanOrEqual(2);
    expect(m.partida.mock.results.length).toBeGreaterThan(1);
    expect(screen.getByTestId("situacao")).toHaveTextContent("Sua vez");      // seis lances: a vez voltou
    expect(screen.getByText("6. 22-18")).toBeTruthy();
  });
  test("o pedido que falhou é refeito quando a conexão volta", async () => {
    const m = mesa(0);
    await render(<TelaDaPartida id="p1" cliente={{ partida: m.partida }} acompanhar={m.acompanhar} />);
    await screen.findByLabelText("Tabuleiro");
    m.partida.mockImplementationOnce(async () => { throw new TypeError("Network request failed"); });
    await act(async () => { m.chegar(1); m.rede(false); });
    await passar();
    expect(screen.getByTestId("conexao")).toHaveTextContent("Sem conexão. Reconectando...");
    expect(screen.getByTestId("situacao")).toHaveTextContent("Sua vez");      // a última posição que veio
    await act(async () => { m.rede(true); });
    await passar();
    expect(screen.queryByTestId("conexao")).toBeNull();
    expect(screen.getByTestId("situacao")).toHaveTextContent("Vez do adversário");
  });
  test("a partida acabou: mostra o resultado e fecha a conexão", async () => {
    const m = mesa(4);
    await render(<TelaDaPartida id="p1" cliente={{ partida: m.partida }} acompanhar={m.acompanhar} />);
    await screen.findByLabelText("Tabuleiro");
    expect(m.parou).not.toHaveBeenCalled();
    await act(async () => { m.acabar(); });
    await passar();
    expect(screen.getByTestId("situacao")).toHaveTextContent("Você perdeu");
    expect(m.parou).toHaveBeenCalled();
  });
  test("tocar duas vezes no mesmo lance, antes de a posição mudar, manda um só", async () => {
    const m = mesa(0);
    const jogar = jest.fn(async () => {});
    await render(<TelaDaPartida id="p1" cliente={{ partida: m.partida, jogar }} acompanhar={m.acompanhar} />);
    await screen.findByLabelText("Tabuleiro");
    const { de, para } = roteiro.lances[0]!.lance;
    for (const casa of [de, para, de, para]) await fireEvent.press(screen.getByTestId("casa-" + casa));
    expect(jogar).toHaveBeenCalledTimes(1);
  });
  test("o lance que as regras não deixam nem sai do celular", async () => {
    const s = servidorDoRoteiro();
    await render(<TelaDaPartida id="p1" cliente={s.cliente} acompanhar={s.acompanhar} />);
    await screen.findByLabelText("Tabuleiro");
    const { de } = roteiro.lances[0]!.lance;
    await fireEvent.press(screen.getByTestId("casa-" + de));
    await fireEvent.press(screen.getByTestId("casa-13"));
    expect(screen.getByTestId("erro")).toHaveTextContent(`As regras não deixam ir da casa ${de} para a 13.`);
    expect(s.enviados).toHaveLength(0);
  });
});

const recusa = (status: number, title: string) => new ErroDaArena({ type: "/erros/x", title, status });
/** A Arena de um lance só: o teste diz o que ela responde. */
function arenaDosLances() {
  const guarda = guardaNaMemoria();
  const estado = { resposta: "certo" as "certo" | Error, la: [] as LanceJogado[], enviados: [] as string[] };
  const arena = {
    jogar: async (partida: string, { numero, lance }: EnvioDeLance): Promise<Evento> => {
      const l = lance as LanceDamas;
      estado.enviados.push(`${partida} ${numero} ${l.de}-${l.para}`);
      if (estado.resposta !== "certo") throw estado.resposta;
      return evento(numero, l.de, l.para);
    },
    lances: async () => estado.la,
  };
  return { guarda, estado, arena };
}
const envio = (numero: number, de: number, para: number): EnvioDeLance => ({ numero, lance: { jogo: "damas", de, para } });
const ouvirTipos = (c: Correio, partida = "p1") => {
  const tipos: (string | null)[] = [];
  c.ouvir(partida, r => { if (tipos.at(-1) !== (r?.tipo ?? null)) tipos.push(r?.tipo ?? null); });
  return tipos;
};

describe("o correio dos lances", () => {
  test("com sinal: enviando, e pronto", async () => {
    const { guarda, estado, arena } = arenaDosLances();
    const c = await Correio.abrir(guarda, "ana", arena);
    const tipos = ouvirTipos(c);
    await c.jogar("p1", envio(1, 22, 18));
    expect(tipos).toEqual([null, "enviando", null]);
    expect(estado.enviados).toEqual(["p1 1 22-18"]);
  });
  test("sem sinal: fica guardado, e vai quando alguém tenta de novo", async () => {
    const { guarda, estado, arena } = arenaDosLances();
    estado.resposta = new TypeError("Network request failed");
    const c = await Correio.abrir(guarda, "ana", arena);
    const tipos = ouvirTipos(c);
    await c.jogar("p1", envio(1, 22, 18));
    expect(tipos.at(-1)).toBe("guardado");
    estado.resposta = "certo";
    await c.tentar();
    expect(tipos).toEqual([null, "enviando", "guardado", "enviando", null]);
  });
  test("o app fechou sem sinal: o lance continua lá, e a tela sabe disso ao abrir", async () => {
    const { guarda, estado, arena } = arenaDosLances();
    estado.resposta = new TypeError("Network request failed");
    await (await Correio.abrir(guarda, "ana", arena)).jogar("p1", envio(1, 22, 18));
    const depois = await Correio.abrir(guarda, "ana", arena);
    expect(ouvirTipos(depois)).toEqual(["guardado"]);
    estado.resposta = "certo";
    await depois.tentar();
    expect(ouvirTipos(depois)).toEqual([null]);
  });
  test("o lance da Ana não vai com a entrada do Bruno", async () => {
    const { guarda, estado, arena } = arenaDosLances();
    estado.resposta = new TypeError("Network request failed");
    await (await Correio.abrir(guarda, "ana", arena)).jogar("p1", envio(1, 22, 18));
    estado.resposta = "certo";
    estado.enviados = [];
    await (await Correio.abrir(guarda, "bruno", arena)).tentar();
    expect(estado.enviados).toEqual([]);
  });
  test("um lance por partida: o segundo toque espera o primeiro", async () => {
    const { guarda, estado, arena } = arenaDosLances();
    const c = await Correio.abrir(guarda, "ana", arena);
    await Promise.all([c.jogar("p1", envio(1, 22, 18)), c.jogar("p1", envio(1, 23, 19)), c.jogar("p2", envio(5, 23, 19))]);
    expect(estado.enviados).toEqual(["p1 1 22-18", "p2 5 23-19"]);
  });
  test("o conflito: outro lance já está lá, e o recado diz por quê", async () => {
    const { guarda, estado, arena } = arenaDosLances();
    estado.resposta = recusa(409, "Esse número já tem lance");
    estado.la = [evento(1, 22, 18).lance!];
    const c = await Correio.abrir(guarda, "ana", arena);
    let ultimo: Recado | null = null;
    c.ouvir("p1", r => { ultimo = r; });
    await c.jogar("p1", envio(1, 23, 19));
    expect(ultimo).toMatchObject({ tipo: "recusado", motivo: "Esse número já tem lance", lance: { de: 23, para: 19 } });
  });
  test("o celular não guarda: o lance vai assim mesmo", async () => {
    const { estado, arena } = arenaDosLances();
    const cheia = { ...guardaNaMemoria(), setItem: async () => { throw new Error("cheio"); } };
    const c = await Correio.abrir(cheia, "ana", arena);
    await c.jogar("p1", envio(1, 22, 18));
    expect(estado.enviados).toEqual(["p1 1 22-18"]);
  });
  test("o ClienteArena pede os lances em GET /partidas/{id}/lances", async () => {
    const { pedidos, fetch } = fetchQueAnota();
    await new ClienteArena("https://arena.exemplo/api/v1", { fetch }).lances("p 1");
    expect(pedidos.map(p => [p.metodo, p.url])).toEqual([["GET", "https://arena.exemplo/api/v1/partidas/p%201/lances"]]);
  });
});

describe("a tela e o correio juntos", () => {
  async function abrir() {
    const { guarda, estado, arena } = arenaDosLances();
    const m = mesa(0);
    const correio = await Correio.abrir(guarda, "ana", arena);
    const cliente = clienteDoApp({ cliente: { partida: m.partida } as unknown as ClienteArena, acompanhar: m.acompanhar }, correio);
    await render(<TelaDaPartida id="p1" cliente={cliente} acompanhar={cliente.acompanhar} />);
    await screen.findByLabelText("Tabuleiro");
    const { de, para } = roteiro.lances[0]!.lance;
    const tocar = async () => { await fireEvent.press(screen.getByTestId("casa-" + de)); await fireEvent.press(screen.getByTestId("casa-" + para)); await passar(); };
    return { m, estado, tocar, lance: `${de}-${para}` };
  }
  test("sem sinal, a tela diz onde está o lance; quando a conexão volta, ele vai sozinho", async () => {
    const { m, estado, tocar, lance } = await abrir();
    estado.resposta = new TypeError("Network request failed");
    await act(async () => { m.rede(false); });
    await tocar();
    expect(screen.getByTestId("recado")).toHaveTextContent(`O lance ${lance} ainda não chegou à Arena. Está guardado e vai quando a rede voltar.`);
    await tocar();
    expect(estado.enviados).toHaveLength(1);                 // tocar de novo não manda outro
    estado.resposta = "certo";
    await act(async () => { m.rede(true); });
    await passar();
    expect(screen.queryByTestId("recado")).toBeNull();
    expect(estado.enviados).toHaveLength(2);
  });
  test("Enviar agora entrega com o ao vivo ainda fora do ar, e a tela pede a posição", async () => {
    const { m, estado, tocar } = await abrir();
    estado.resposta = new TypeError("Network request failed");
    await act(async () => { m.rede(false); });
    await tocar();
    estado.resposta = "certo";
    const antes = m.partida.mock.calls.length;
    await fireEvent.press(screen.getByRole("button", { name: "Enviar agora" }));
    await passar();
    expect(screen.queryByTestId("recado")).toBeNull();
    expect(m.partida.mock.calls.length).toBe(antes + 1);
  });
  test("recusado: a tela conta o lance e o motivo, e dá para jogar outro", async () => {
    const { estado, tocar, lance } = await abrir();
    estado.resposta = recusa(422, "Esse lance não vale");
    await tocar();
    expect(screen.getByTestId("recado")).toHaveTextContent(`O lance ${lance} não valeu: Esse lance não vale`);
    estado.resposta = "certo";
    await tocar();
    expect(estado.enviados).toHaveLength(2);
    expect(screen.queryByTestId("recado")).toBeNull();
  });
});

describe("a entrada", () => {
  test("entra com apelido e senha", async () => {
    const entrar = jest.fn(async (_a: string, _s: string) => {});
    const aoEntrar = jest.fn();
    await render(<TelaDeEntrada entrar={entrar} aoEntrar={aoEntrar} />);
    await fireEvent.changeText(screen.getByLabelText("Apelido"), "ana");
    await fireEvent.changeText(screen.getByLabelText("Senha"), "senha-da-ana");
    expect(screen.getByLabelText("Senha").props.secureTextEntry).toBe(true);
    expect(screen.getByLabelText("Apelido").props.autoCapitalize).toBe("none");
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
    await waitFor(() => expect(aoEntrar).toHaveBeenCalledTimes(1));
    expect(entrar).toHaveBeenCalledWith("ana", "senha-da-ana");
  });
  test("senha errada mostra a mensagem, e não entra", async () => {
    const aoEntrar = jest.fn();
    await render(<TelaDeEntrada entrar={async () => { throw new Error("401"); }} aoEntrar={aoEntrar} />);
    await fireEvent.changeText(screen.getByLabelText("Apelido"), "ana");
    await fireEvent.changeText(screen.getByLabelText("Senha"), "errada-123");
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Apelido ou senha não conferem.")).toBeTruthy();
    expect(aoEntrar).not.toHaveBeenCalled();
  });
  test("tocar duas vezes enquanto espera manda um pedido só", async () => {
    const respostas: (() => void)[] = [];
    const entrar = jest.fn(() => new Promise<void>(ok => { respostas.push(ok); }));
    await render(<TelaDeEntrada entrar={entrar} aoEntrar={() => {}} />);
    const botao = () => screen.getByRole("button", { name: "Entrar" });
    const primeiro = fireEvent.press(botao());
    await waitFor(() => expect(entrar).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(botao()).toBeDisabled());
    const segundo = fireEvent.press(botao());
    await act(async () => { await new Promise(ok => setTimeout(ok, 20)); });
    expect(entrar).toHaveBeenCalledTimes(1);
    await act(async () => { respostas.forEach(r => r()); await Promise.all([primeiro, segundo]); });
  });
  test.each([
    ["sem rede", new TypeError("Network request failed"), "Sem conexão com a Arena. Confira a internet e tente de novo."],
    ["Arena com defeito", new ErroDaArena({ type: "about:blank", title: "erro", status: 503 }), "A Arena está com problemas. Tente daqui a pouco."],
    ["senha errada", new ErroDaArena({ type: "/erros/nao-entrou", title: "não", status: 401 }), "Apelido ou senha não conferem."],
  ])("%s: a mensagem não põe a culpa na senha", async (_nome, erro, mensagem) => {
    await render(<TelaDeEntrada entrar={async () => { throw erro; }} aoEntrar={() => {}} />);
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText(mensagem)).toBeTruthy();
  });
});
