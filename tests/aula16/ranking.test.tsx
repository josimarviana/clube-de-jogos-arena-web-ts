// Aula 16: estado, efeitos e listas. O ranking que não pisca e não mostra resposta velha.
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { Ranking } from "../../app/src/componentes/Ranking.tsx";
import type { Jogo } from "../../contracts/arena.ts";
import type { LinhaDoRanking } from "../../contracts/api.ts";

function promessa<T>() {
  let ok!: (v: T) => void, falha!: (e: unknown) => void;
  const p = new Promise<T>((a, b) => { ok = a; falha = b; });
  return { p, ok, falha };
}
const naTela = () => screen.queryAllByRole("listitem").map(li => li.textContent);
const linhas = (...nomes: string[]): LinhaDoRanking[] => nomes.map((apelido, i) => ({ posicao: i + 1, apelido, elo: 1500 - i * 10, partidas: 10 }));

describe("o ranking", () => {
  it("mostra a lista quando chega", async () => {
    const r = promessa<LinhaDoRanking[]>();
    render(<Ranking jogo="damas" carregar={() => r.p} />);
    await act(async () => r.ok(linhas("ana", "bruno")));
    expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["ana (1500)", "bruno (1490)"]);
  });
  it("ao trocar de jogo, a lista antiga fica até a nova chegar, marcada como carregando", async () => {
    const pedidos = new Map<Jogo, ReturnType<typeof promessa<LinhaDoRanking[]>>>();
    const carregar = (j: Jogo) => { const p = promessa<LinhaDoRanking[]>(); pedidos.set(j, p); return p.p; };
    const { rerender } = render(<Ranking jogo="damas" carregar={carregar} />);
    await act(async () => pedidos.get("damas")!.ok(linhas("ana")));
    rerender(<Ranking jogo="xadrez" carregar={carregar} />);
    expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["ana (1500)"]);
    expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "true");
    await act(async () => pedidos.get("xadrez")!.ok(linhas("carla")));
    expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["carla (1500)"]);
    expect(screen.getByRole("list")).not.toHaveAttribute("aria-busy", "true");
  });
  it("a resposta atrasada de um jogo antigo não aparece", async () => {
    const pedidos = new Map<Jogo, ReturnType<typeof promessa<LinhaDoRanking[]>>>();
    const carregar = (j: Jogo) => { const p = promessa<LinhaDoRanking[]>(); pedidos.set(j, p); return p.p; };
    const { rerender } = render(<Ranking jogo="damas" carregar={carregar} />);
    rerender(<Ranking jogo="xadrez" carregar={carregar} />);
    await act(async () => pedidos.get("xadrez")!.ok(linhas("carla")));
    await act(async () => pedidos.get("damas")!.ok(linhas("ana")));
    expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["carla (1500)"]);
  });
  it("cancela o pedido antigo pelo AbortSignal", async () => {
    const sinais: AbortSignal[] = [];
    const carregar = vi.fn((_: Jogo, s: AbortSignal) => { sinais.push(s); return new Promise<LinhaDoRanking[]>(() => {}); });
    const { rerender, unmount } = render(<Ranking jogo="damas" carregar={carregar} />);
    rerender(<Ranking jogo="xadrez" carregar={carregar} />);
    expect(sinais[0]!.aborted).toBe(true);
    unmount();
    expect(sinais.at(-1)!.aborted).toBe(true);
  });
  it("não pede de novo se o jogo não mudou", async () => {
    const carregar = vi.fn(() => Promise.resolve(linhas("ana")));
    const { rerender } = render(<Ranking jogo="damas" carregar={carregar} />);
    await act(async () => {});
    rerender(<Ranking jogo="damas" carregar={carregar} />);
    await act(async () => {});
    expect(carregar).toHaveBeenCalledTimes(1);
  });
  it("se falhar, avisa", async () => {
    render(<Ranking jogo="damas" carregar={() => Promise.reject(new TypeError("Failed to fetch"))} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não deu para carregar o ranking.");
  });
});

describe("o que aparece em cada situação", () => {
  it("antes da primeira resposta, avisa que está carregando", () => {
    render(<Ranking jogo="damas" carregar={() => new Promise(() => {})} />);
    expect(screen.getByText("Carregando o ranking…")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("com a lista vazia, diz que não há ninguém", async () => {
    render(<Ranking jogo="baralho" carregar={async () => []} />);
    expect(await screen.findByText("Ninguém no ranking ainda.")).toBeInTheDocument();
    expect(screen.queryByText("Carregando o ranking…")).toBeNull();
  });
  it("se falhar ao trocar de jogo, a lista do outro jogo sai da tela", async () => {
    const carregar = (j: Jogo) => j === "damas" ? Promise.resolve(linhas("ana")) : Promise.reject(new TypeError("Failed to fetch"));
    const { rerender } = render(<Ranking jogo="damas" carregar={carregar} />);
    await screen.findByText("ana (1500)");
    rerender(<Ranking jogo="xadrez" carregar={carregar} />);
    await screen.findByRole("alert");
    expect(naTela()).toEqual([]);
  });
  it("ao trocar de jogo depois de uma falha, o aviso sai", async () => {
    const carregar = (j: Jogo) => j === "damas" ? Promise.reject(new TypeError("Failed to fetch")) : new Promise<LinhaDoRanking[]>(() => {});
    const { rerender } = render(<Ranking jogo="damas" carregar={carregar} />);
    await screen.findByRole("alert");
    rerender(<Ranking jogo="xadrez" carregar={carregar} />);
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("a falha atrasada de um jogo antigo não vira aviso", async () => {
    const damas = promessa<LinhaDoRanking[]>();
    const carregar = (j: Jogo) => j === "damas" ? damas.p : Promise.resolve(linhas("carla"));
    const { rerender } = render(<Ranking jogo="damas" carregar={carregar} />);
    rerender(<Ranking jogo="xadrez" carregar={carregar} />);
    await screen.findByText("carla (1500)");
    await act(async () => damas.falha(new DOMException("cancelado", "AbortError")));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(naTela()).toEqual(["carla (1500)"]);
  });
});

describe("quando pedir de novo", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });
  const passar = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

  it("uma função carregar nova, com o mesmo jogo, não pede de novo", async () => {
    const pedidos: Jogo[] = [];
    const pagina = () => <Ranking jogo="damas" carregar={async j => { pedidos.push(j); return linhas("ana"); }} />;
    const { rerender } = render(pagina());
    for (let segundo = 1; segundo <= 5; segundo++) { await passar(1000); rerender(pagina()); }
    await passar(0);
    expect(pedidos).toEqual(["damas"]);
  });
  it("sem aCada, pede uma vez só", async () => {
    const carregar = vi.fn(async () => linhas("ana"));
    render(<Ranking jogo="damas" carregar={carregar} />);
    await passar(3_600_000);
    expect(carregar).toHaveBeenCalledTimes(1);
  });
  it("com aCada, atualiza sozinho, e a lista não sai da tela", async () => {
    const segundo = promessa<LinhaDoRanking[]>();
    const carregar = vi.fn().mockResolvedValueOnce(linhas("ana", "bruno")).mockReturnValueOnce(segundo.p);
    render(<Ranking jogo="damas" carregar={carregar} aCada={30_000} />);
    await passar(29_999);
    expect(carregar).toHaveBeenCalledTimes(1);
    await passar(1);
    expect(carregar).toHaveBeenCalledTimes(2);
    expect(naTela()).toEqual(["ana (1500)", "bruno (1490)"]);
    const ana = screen.getByText("ana (1500)");
    await act(async () => segundo.ok([{ posicao: 1, apelido: "bruno", elo: 1510, partidas: 11 }, { posicao: 2, apelido: "ana", elo: 1500, partidas: 10 }]));
    expect(naTela()).toEqual(["bruno (1510)", "ana (1500)"]);
    expect(screen.getByText("ana (1500)")).toBe(ana);
  });
  it("com a Arena lenta, não há dois pedidos no ar", async () => {
    const lento = promessa<LinhaDoRanking[]>();
    const carregar = vi.fn(() => lento.p);
    render(<Ranking jogo="damas" carregar={carregar} aCada={1000} />);
    await passar(10_000);
    expect(carregar).toHaveBeenCalledTimes(1);
    await act(async () => lento.ok(linhas("ana")));
    await passar(1000);
    expect(carregar).toHaveBeenCalledTimes(2);
  });
  it("uma falha não apaga a lista nem para a atualização", async () => {
    const carregar = vi.fn().mockResolvedValueOnce(linhas("ana"))
      .mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue(linhas("bruno"));
    render(<Ranking jogo="damas" carregar={carregar} aCada={1000} />);
    await passar(1000);
    expect(screen.getByRole("alert")).toHaveTextContent("Não deu para carregar o ranking.");
    expect(naTela()).toEqual(["ana (1500)"]);
    await passar(1000);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(naTela()).toEqual(["bruno (1500)"]);
  });
  it("enquanto tenta de novo, o aviso da falha continua", async () => {
    const carregar = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockReturnValue(new Promise(() => {}));
    render(<Ranking jogo="damas" carregar={carregar} aCada={1000} />);
    await passar(1000);
    expect(carregar).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
  it("fora da tela, para de pedir", async () => {
    const carregar = vi.fn(async () => linhas("ana"));
    const { unmount } = render(<Ranking jogo="damas" carregar={carregar} aCada={1000} />);
    await passar(1000);
    unmount();
    await passar(10_000);
    expect(carregar).toHaveBeenCalledTimes(2);
  });
  it("no StrictMode, que monta duas vezes, fica uma atualização só", async () => {
    const sinais: AbortSignal[] = [];
    const carregar = async (_: Jogo, s: AbortSignal) => { sinais.push(s); return linhas("ana"); };
    render(<StrictMode><Ranking jogo="damas" carregar={carregar} aCada={1000} /></StrictMode>);
    await passar(3000);
    expect(sinais.map(s => s.aborted)).toEqual([true, false, false, false, false]);
    expect(naTela()).toEqual(["ana (1500)"]);
  });
});
