// Na mão de onze, a outra dupla também decide.
import * as seu from "../../../src/truco/marcador.ts";
export * from "../../../src/truco/marcador.ts";
export function marcar(m: seu.Marcador, e: seu.EventoDoMarcador): seu.Marcador {
  const decide = m.decideOnze !== null && (e.tipo === "aceitar" || e.tipo === "correr");
  return seu.marcar(m, decide ? { ...e, dupla: m.decideOnze! } : e);
}
