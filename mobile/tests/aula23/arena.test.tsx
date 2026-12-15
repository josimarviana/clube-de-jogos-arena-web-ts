// Aula 23: jogar na Arena pelo celular. O app usa o mesmo cliente do navegador, e o lance que sai do celular
// é o mesmo que sai do navegador.
import { describe, expect, jest, test } from "@jest/globals";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { ClienteArena } from "../../../app/src/rede/cliente.ts";
import { conectar } from "../../src/conexao.ts";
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
      : String(url).endsWith("/lances") ? JSON.parse(String(init.body)).lance : [];
    return new Response(JSON.stringify(corpo), { status: String(url).endsWith("/lances") ? 201 : 200, headers: { "content-type": "application/json" } });
  };
  return { pedidos, fetch: f as typeof fetch };
}

class SocketFalso {
  static abertos: SocketFalso[] = [];
  url: string;
  onmessage: ((m: MessageEvent) => void) | null = null;
  onclose: (() => void) | null = null;
  constructor(url: string) { this.url = url; SocketFalso.abertos.push(this); }
  close() { this.onclose?.(); }
}

describe("o mesmo cliente do navegador", () => {
  test("conectar devolve um ClienteArena das aulas 12 e 13, não outro", () => {
    const c = conectar("https://arena.exemplo/api/v1", { fetch: fetchQueAnota().fetch });
    expect(c.cliente).toBeInstanceOf(ClienteArena);
  });
  test("o lance que sai do celular é o mesmo que sai do navegador", async () => {
    const lance = { numero: 0, lance: roteiro.lances[0]!.lance };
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
});
