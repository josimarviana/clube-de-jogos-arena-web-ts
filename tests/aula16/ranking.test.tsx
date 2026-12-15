// Aula 16: estado, efeitos e listas. O ranking que não pisca e não mostra resposta velha.
import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { Ranking } from "../../app/src/componentes/Ranking.tsx";
import type { Jogo } from "../../contracts/arena.ts";
import type { LinhaDoRanking } from "../../contracts/api.ts";

function promessa<T>() {
  let ok!: (v: T) => void, falha!: (e: unknown) => void;
  const p = new Promise<T>((a, b) => { ok = a; falha = b; });
  return { p, ok, falha };
}
const linhas = (...nomes: string[]): LinhaDoRanking[] => nomes.map((apelido, i) => ({ apelido, elo: 1500 - i * 10 }));

describe("o ranking", () => {
  it("mostra a lista quando chega", async () => {
    const r = promessa<LinhaDoRanking[]>();
    render(<Ranking jogo="damas" carregar={() => r.p} />);
    await act(async () => r.ok(linhas("ana", "beto")));
    expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["ana (1500)", "beto (1490)"]);
  });
  it("ao trocar de jogo, a lista antiga fica até a nova chegar, marcada como carregando", async () => {
    const pedidos = new Map<Jogo, ReturnType<typeof promessa<LinhaDoRanking[]>>>();
    const carregar = (j: Jogo) => { const p = promessa<LinhaDoRanking[]>(); pedidos.set(j, p); return p.p; };
    const { rerender } = render(<Ranking jogo="damas" carregar={carregar} />);
    await act(async () => pedidos.get("damas")!.ok(linhas("ana")));
    rerender(<Ranking jogo="xadrez" carregar={carregar} />);
    expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["ana (1500)"]);
    expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "true");
    await act(async () => pedidos.get("xadrez")!.ok(linhas("caio")));
    expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["caio (1500)"]);
    expect(screen.getByRole("list")).not.toHaveAttribute("aria-busy", "true");
  });
  it("a resposta atrasada de um jogo antigo não aparece", async () => {
    const pedidos = new Map<Jogo, ReturnType<typeof promessa<LinhaDoRanking[]>>>();
    const carregar = (j: Jogo) => { const p = promessa<LinhaDoRanking[]>(); pedidos.set(j, p); return p.p; };
    const { rerender } = render(<Ranking jogo="damas" carregar={carregar} />);
    rerender(<Ranking jogo="xadrez" carregar={carregar} />);
    await act(async () => pedidos.get("xadrez")!.ok(linhas("caio")));
    await act(async () => pedidos.get("damas")!.ok(linhas("ana")));
    expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["caio (1500)"]);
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
