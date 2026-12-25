// Aula 24: a ponte com o expo-notifications. O pacote é trocado por um falso: aqui se confere o que o app pede a ele.
import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import * as Notificacoes from "expo-notifications";
import { aoTocarNoAviso, notificar, permissao, prepararAvisos, retirar } from "../../src/avisos/celular.ts";

jest.mock("expo-notifications", () => ({
  IosAuthorizationStatus: { NOT_DETERMINED: 0, DENIED: 1, AUTHORIZED: 2, PROVISIONAL: 3 },
  AndroidImportance: { DEFAULT: 5, HIGH: 6 },
  setNotificationHandler: jest.fn(),
  scheduleNotificationAsync: jest.fn(async () => "id"),
  dismissNotificationAsync: jest.fn(async () => {}),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(),
  getLastNotificationResponseAsync: jest.fn(async () => null),
  clearLastNotificationResponseAsync: jest.fn(async () => {}),
}));
const falso = jest.mocked(Notificacoes);
const resposta = (data: unknown) => ({ notification: { request: { content: { data } } } }) as unknown as Notificacoes.NotificationResponse;
const estado = (granted: boolean, canAskAgain: boolean, ios?: number) =>
  ({ granted, canAskAgain, ios: ios === undefined ? undefined : { status: ios } }) as unknown as Awaited<ReturnType<typeof Notificacoes.getPermissionsAsync>>;
const aviso = { id: "p1:2:sua-vez", partida: "p1", titulo: "É a sua vez", corpo: "beto jogou 11-16." };

let tocar: (r: Notificacoes.NotificationResponse) => void = () => {};
const remove = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  falso.getLastNotificationResponseAsync.mockResolvedValue(null);
  falso.addNotificationResponseReceivedListener.mockImplementation(f => { tocar = f; return { remove } as never; });
});

describe("mostrar e tirar", () => {
  test("o aviso leva a partida e usa o identificador dela, para o novo trocar o velho", async () => {
    await notificar(aviso);
    await notificar({ ...aviso, id: "p1:4:sua-vez" });
    const pedidos = falso.scheduleNotificationAsync.mock.calls.map(c => c[0]);
    expect(pedidos[0]).toMatchObject({ content: { title: "É a sua vez", body: "beto jogou 11-16.", data: { partida: "p1" } } });
    expect(pedidos[0]!.identifier).toBeTruthy();
    expect(pedidos[1]!.identifier).toBe(pedidos[0]!.identifier);
    await notificar({ ...aviso, partida: "p2" });
    expect(falso.scheduleNotificationAsync.mock.calls[2]![0].identifier).not.toBe(pedidos[0]!.identifier);
    await retirar("p1");
    expect(falso.dismissNotificationAsync).toHaveBeenCalledWith(pedidos[0]!.identifier!);
  });
  test("com o app na frente, mostra a faixa sem som", async () => {
    prepararAvisos();
    const jeito = await falso.setNotificationHandler.mock.calls[0]![0]!.handleNotification({} as never);
    expect(jeito).toMatchObject({ shouldShowBanner: true, shouldPlaySound: false });
  });
});

describe("a permissão", () => {
  test.each([
    [estado(true, true), "concedida"], [estado(false, true), "perguntar"], [estado(false, false), "negada"], [estado(false, false, 3), "concedida"],
  ])("%j vira %s", async (p, esperado) => {
    falso.getPermissionsAsync.mockResolvedValue(p);
    expect(await permissao.ler()).toBe(esperado);
    expect(falso.requestPermissionsAsync).not.toHaveBeenCalled();
  });
  test("o canal do Android existe antes da pergunta, e é o canal do aviso", async () => {
    const ordem: string[] = [];
    falso.setNotificationChannelAsync.mockImplementation(async () => { await Promise.resolve(); ordem.push("canal"); return null; });
    falso.requestPermissionsAsync.mockImplementation(async () => { ordem.push("pergunta"); return estado(true, true); });
    expect(await permissao.pedir()).toBe("concedida");
    expect(ordem).toEqual(["canal", "pergunta"]);
    await notificar(aviso);
    expect(falso.scheduleNotificationAsync.mock.calls[0]![0].trigger).toEqual({ channelId: falso.setNotificationChannelAsync.mock.calls[0]![0] });
  });
});

describe("o toque no aviso", () => {
  test("com o app aberto, entrega a partida e esquece o toque", async () => {
    const ouvinte = jest.fn();
    aoTocarNoAviso(ouvinte);
    tocar(resposta({ partida: "p1" }));
    expect(ouvinte.mock.calls).toEqual([["p1"]]);
    expect(falso.clearLastNotificationResponseAsync).toHaveBeenCalled();
  });
  test("o toque que abriu o app também conta", async () => {
    falso.getLastNotificationResponseAsync.mockResolvedValue(resposta({ partida: "p2" }));
    const ouvinte = jest.fn();
    aoTocarNoAviso(ouvinte);
    await new Promise(ok => setTimeout(ok, 0));
    expect(ouvinte.mock.calls).toEqual([["p2"]]);
  });
  test.each([[undefined], [{}], [{ partida: 7 }]])("dados estranhos (%j) não abrem nada", data => {
    const ouvinte = jest.fn();
    aoTocarNoAviso(ouvinte);
    tocar(resposta(data));
    expect(ouvinte).not.toHaveBeenCalled();
  });
  test("quem parou de ouvir não recebe mais", () => {
    const ouvinte = jest.fn();
    aoTocarNoAviso(ouvinte)();
    tocar(resposta({ partida: "p1" }));
    expect(remove).toHaveBeenCalled();
    expect(ouvinte).not.toHaveBeenCalled();
  });
});
