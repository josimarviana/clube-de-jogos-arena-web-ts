// Um servidor de mentira que segue a partida curta do juiz de damas (a mesma da aula 18 do app web)
// e confere cada lance que a tela manda.
import { expect } from "@jest/globals";
import type { EnvioDeLance, EstadoDamas, LanceDamas, Situacao } from "../../../contracts/arena.ts";
import type { Evento, Partida } from "../../../contracts/api.ts";
import { lerFixture } from "./fixtures.ts";

export interface Roteiro { inicial: EstadoDamas; lances: { assento: number; lance: LanceDamas; depois: EstadoDamas }[]; fim: Situacao }
export const roteiro = lerFixture<Roteiro>("damas-partida-curta.json");

export function servidorDoRoteiro() {
  let feitos = 0;
  let situacao: Situacao = { terminou: false, vencedores: [] };
  let aoEvento: ((e: Evento) => void) | null = null;
  let parado = false;
  const enviados: EnvioDeLance[] = [];
  const estado = () => (feitos === 0 ? roteiro.inicial : roteiro.lances[feitos - 1]!.depois);
  const partida = (): Partida => ({
    id: "p1", jogo: "damas", numero: feitos, estado: estado(), situacao, meuAssento: 0,
    assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "beto" }],
  });
  const evento = (e: Evento) => aoEvento?.(e);
  const cliente = {
    partida: async (id: string) => { expect(id).toBe("p1"); return partida(); },
    jogar: async (id: string, envio: EnvioDeLance) => {
      enviados.push(envio);
      const esperado = roteiro.lances[feitos]!;
      expect(esperado.assento).toBe(0);
      expect(envio.numero).toBe(feitos + 1);
      const l = envio.lance as LanceDamas;
      expect({ de: l.de, para: l.para }).toEqual({ de: esperado.lance.de, para: esperado.lance.para });
      feitos++;
      const registrado: Evento = { tipo: "lance", partida: id, numero: feitos, lance: { numero: feitos, assento: 0, lance: esperado.lance, em: "" } };
      queueMicrotask(() => evento(registrado));
      return registrado;
    },
  };
  const acompanhar = (id: string, f: (e: Evento) => void) => { expect(id).toBe("p1"); aoEvento = f; return () => { parado = true; aoEvento = null; }; };
  const adversarioJoga = () => {
    const l = roteiro.lances[feitos]!;
    expect(l.assento).toBe(1);
    feitos++;
    evento({ tipo: "lance", partida: "p1", numero: feitos, lance: { numero: feitos, assento: 1, lance: l.lance, em: "" } });
  };
  const terminar = () => {
    situacao = roteiro.fim;
    evento({ tipo: "fim", partida: "p1", numero: feitos + 1, situacao });
  };
  return { cliente, acompanhar, adversarioJoga, terminar, enviados, feitos: () => feitos, parado: () => parado };
}

/** As peças que o tabuleiro do juiz tem, como "b22", "P5". */
export function pecasDoJuiz(e: EstadoDamas): string[] {
  const r: string[] = [];
  e.tabuleiro.forEach((linha, l) => [...linha].forEach((ch, c) => { if (ch !== ".") r.push(ch + (l * 4 + Math.floor(c / 2) + 1)); }));
  return r.sort();
}
