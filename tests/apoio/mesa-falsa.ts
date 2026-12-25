// Aula 18: uma mesa que segue o roteiro de damas-partida-curta.json, uma partida julgada pelo juiz Java.
// O teste manda no adversário, nas recusas e nas demoras. Quem confere o lance é o roteiro.
import { act } from "@testing-library/react";
import { vi } from "vitest";
import type { EstadoDamas, LanceDamas, Situacao } from "../../contracts/arena.ts";
import type { Evento, Partida } from "../../contracts/api.ts";
import { lerFixture } from "./exemplos.ts";

export interface Roteiro { inicial: EstadoDamas; lances: { assento: number; lance: LanceDamas; depois: EstadoDamas }[]; fim: Situacao }
export const roteiro = lerFixture<Roteiro>("damas-partida-curta.json");

export function mesa(opcoes: { jaJogados?: number; assisto?: boolean } = {}) {
  const eventos: Evento[] = [];
  const ouvintes = new Map<string, (e: Evento) => void>();
  const recusas: unknown[] = [];
  let situacao: Situacao = { terminou: false, vencedores: [] };
  const feitos = () => eventos.filter(e => e.tipo === "lance").length;
  const foto = (id: string): Partida => ({
    id, jogo: "damas", numero: feitos(), ultimoEvento: eventos.length, situacao,
    estado: feitos() === 0 ? roteiro.inicial : roteiro.lances[feitos() - 1]!.depois,
    assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }], ...(opcoes.assisto ? {} : { meuAssento: 0 as const }),
  });
  const mandar = (e: Omit<Evento, "partida" | "numero">) => {
    const evento: Evento = { ...e, partida: "p1", numero: eventos.length + 1 };
    eventos.push(evento);
    ouvintes.forEach(f => f(evento));
    return evento;
  };
  const registrar = () => {
    const { assento, lance } = roteiro.lances[feitos()]!;
    return mandar({ tipo: "lance", lance: { numero: feitos() + 1, assento: assento as 0 | 1, lance, em: "" } });
  };
  for (let i = 0; i < (opcoes.jaJogados ?? 0); i++) registrar();

  return {
    cliente: {
      partida: vi.fn(async (id: string) => foto(id)),
      jogar: vi.fn(async (_id: string, _envio: { numero: number; lance: unknown }): Promise<Evento> => {
        if (recusas.length > 0) throw recusas.shift();
        return registrar();
      }),
    },
    /** Como o WebSocket sem "depois": a história toda e, em seguida, cada evento novo. */
    acompanhar: vi.fn((id: string, f: (e: Evento) => void) => {
      eventos.forEach(e => f(e));
      ouvintes.set(id, f);
      return () => { ouvintes.delete(id); };
    }),
    foto,
    ouvindo: () => [...ouvintes.keys()],
    recusarOProximo: (erro: unknown) => { recusas.push(erro); },
    /** O próximo lance do roteiro, sem passar pela página. */
    joga: () => act(async () => { registrar(); }),
    conversa: () => act(async () => { mandar({ tipo: "chat", assento: 1, texto: "Boa!" }); }),
    termina: (fim: Situacao = roteiro.fim) => act(async () => { situacao = fim; mandar({ tipo: "fim", situacao }); }),
  };
}
