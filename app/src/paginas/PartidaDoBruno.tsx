// Aula 18: a página da partida do Bruno. Funciona com o mouse, para quem vê a tela, quando nada dá errado.
import { useEffect, useRef, useState } from "react";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import type { Partida } from "../../../contracts/api.ts";
import { desenharTabuleiro } from "../tabuleiro/desenhar.ts";
import type { PropsDaPagina } from "./PaginaDaPartida.tsx";

export function PartidaDoBruno({ id, cliente, acompanhar }: PropsDaPagina) {
  const [partida, setPartida] = useState<Partida | null>(null);
  const [lances, setLances] = useState<string[]>([]);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const buscar = () => cliente.partida(id).then(setPartida);
    buscar();
    return acompanhar(id, e => {
      if (e.lance) setLances(antes => [...antes, e.lance!.lance.texto ?? ""]);
      buscar();
    });
  }, []);

  useEffect(() => {
    if (!partida) return;
    desenharTabuleiro(svg.current!, partida.estado as EstadoDamas, lance => {
      if (partida.estado.vez === partida.meuAssento) cliente.jogar(id, { numero: partida.numero + 1, lance }).catch(() => {});
    });
  });

  return (
    <>
      <div className="situacao">{partida?.estado.vez === partida?.meuAssento ? "Sua vez" : "Vez do adversário"}</div>
      <svg ref={svg} />
      <div className="lances">{lances.map((t, i) => <div key={i}>{t}</div>)}</div>
    </>
  );
}
