// Quem corre entrega o valor pedido, e não o de antes do pedido.
import * as seu from "../../../src/truco/marcador.ts";
export * from "../../../src/truco/marcador.ts";
export function marcar(m: seu.Marcador, e: seu.EventoDoMarcador): seu.Marcador {
  const vale = e.tipo === "correr" && m.pedido !== null && m.quemPediu !== e.dupla;
  return seu.marcar(vale ? { ...m, valor: m.pedido! } : m, e);
}
