// Um fetch de mentira que responde como a Arena, para testar sem servidor.
import { vi } from "vitest";

export interface Pedido { metodo: string; caminho: string; cabecalhos: Headers; corpo: unknown }
export type Resposta = { status: number; corpo?: unknown };

export function fetchFalso(responder: (p: Pedido) => Resposta | Promise<Resposta>) {
  const pedidos: Pedido[] = [];
  const f = vi.fn(async (entrada: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(String(entrada));
    const pedido: Pedido = {
      metodo: (init.method ?? "GET").toUpperCase(),
      caminho: url.pathname + url.search,
      cabecalhos: new Headers(init.headers),
      corpo: init.body ? JSON.parse(String(init.body)) : undefined,
    };
    pedidos.push(pedido);
    const r = await responder(pedido);
    const tipo = r.status >= 400 ? "application/problem+json" : "application/json";
    return new Response(r.corpo === undefined ? null : JSON.stringify(r.corpo), { status: r.status, headers: { "content-type": tipo } });
  });
  return { fetch: f as unknown as typeof fetch, pedidos };
}

export const problema = (status: number, type: string, title: string) => ({ status, corpo: { type, title, status } });
