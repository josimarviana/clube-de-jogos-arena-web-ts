// Aula 24, pronto: os avisos do Bruno. Todo evento vira aviso, de todas as partidas, sem olhar mais nada.
import type { Evento, Partida } from "../../../contracts/api.ts";
import type { Acompanhar } from "../conexao.ts";
import type { Aviso } from "./avisador.ts";

let numero = 0;

export function avisarComoOBruno(partidas: Partida[], acompanhar: Acompanhar, notificar: (a: Aviso) => void): () => void {
  const parar = partidas.map(p => acompanhar(p.id, (e: Evento) => {
    notificar({ id: String(++numero), partida: p.id, titulo: "Arena", corpo: `Novidade na partida ${p.id}` });
  }));
  return () => parar.forEach(f => f());
}
