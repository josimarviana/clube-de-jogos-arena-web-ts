// Aula 11: assíncrono. Tempo-limite com AbortSignal e erro de rede virando frase.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { comLimite, mensagemDoErro, TempoEsgotado } from "../../app/src/rede/limite.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("comLimite", () => {
  it("devolve o resultado quando a tarefa chega a tempo", async () => {
    const p = comLimite(() => new Promise<number>(ok => setTimeout(() => ok(7), 100)), 1000);
    await vi.advanceTimersByTimeAsync(100);
    await expect(p).resolves.toBe(7);
  });
  it("desiste depois do tempo e aborta o sinal", async () => {
    let sinal: AbortSignal | undefined;
    const p = comLimite((s) => { sinal = s; return new Promise<number>(() => {}); }, 500);
    const conferido = expect(p).rejects.toBeInstanceOf(TempoEsgotado);
    await vi.advanceTimersByTimeAsync(500);
    await conferido;
    expect(sinal?.aborted).toBe(true);
  });
  it("dá TempoEsgotado mesmo quando a tarefa desiste ao ser abortada (como o fetch)", async () => {
    const p = comLimite((s) => new Promise<number>((_, falhar) => {
      s.addEventListener("abort", () => falhar(new DOMException("signal is aborted without reason", "AbortError")));
    }), 500);
    const conferido = expect(p).rejects.toBeInstanceOf(TempoEsgotado);
    await vi.advanceTimersByTimeAsync(500);
    await conferido;
  });
  it("devolve o resultado que chega 1 ms antes do limite", async () => {
    const p = comLimite(() => new Promise<number>(ok => setTimeout(() => ok(7), 499)), 500);
    await vi.advanceTimersByTimeAsync(499);
    await expect(p).resolves.toBe(7);
  });
  it("não aborta o sinal de quem chegou a tempo", async () => {
    let sinal: AbortSignal | undefined;
    await comLimite((s) => { sinal = s; return Promise.resolve(1); }, 500);
    await vi.advanceTimersByTimeAsync(1000);
    expect(sinal?.aborted).toBe(false);
  });
  it("repassa o erro da tarefa", async () => {
    await expect(comLimite(() => Promise.reject(new Error("caiu")), 500)).rejects.toThrow("caiu");
  });
  it("limpa o temporizador quando termina", async () => {
    await comLimite(() => Promise.resolve(1), 500);
    expect(vi.getTimerCount()).toBe(0);
  });
  it("limpa o temporizador também quando a tarefa falha", async () => {
    await comLimite(() => Promise.reject(new Error("caiu")), 500).catch(() => {});
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("mensagemDoErro", () => {
  it("tempo esgotado", () => {
    expect(mensagemDoErro(new TempoEsgotado("A Arena demorou demais para responder."))).toBe("A Arena demorou demais para responder.");
  });
  it("sem rede (o fetch rejeita com TypeError)", () => {
    expect(mensagemDoErro(new TypeError("Failed to fetch"))).toBe("Sem conexão com a Arena. Confira a internet e tente de novo.");
  });
  it("qualquer outra coisa, sem mostrar detalhes técnicos", () => {
    expect(mensagemDoErro(new Error("NullPointerException"))).toBe("Algo deu errado. Tente de novo.");
    expect(mensagemDoErro("???")).toBe("Algo deu errado. Tente de novo.");
  });
});
