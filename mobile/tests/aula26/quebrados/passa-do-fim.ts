// O placar passa da meta: 11 mais 3 vira 14.
import * as seu from "../../../src/truco/marcador.ts";
export * from "../../../src/truco/marcador.ts";
export function marcar(m: seu.Marcador, e: seu.EventoDoMarcador): seu.Marcador {
  const n = seu.marcar(m, e);
  if (e.tipo !== "ganhou" || n === m || n.vencedor !== e.dupla) return n;
  const pontos: [number, number] = [...n.pontos];
  pontos[e.dupla] = m.pontos[e.dupla] + m.valor;
  return { ...n, pontos };
}
