// Toque em qualquer partida da lista, e abre a primeira.
import { useRef } from "react";
import type { ComponentProps } from "react";
import { ListaDePartidas as Sua } from "../../../src/ListaDePartidas.tsx";
export function ListaDePartidas(p: ComponentProps<typeof Sua>) {
  const primeira = useRef<string | null>(null);
  const carregar = useRef(async () => { const l = await p.carregar(); primeira.current = l[0]?.id ?? null; return l; }).current;
  return <Sua {...p} carregar={carregar} aoAbrir={id => p.aoAbrir(primeira.current ?? id)} />;
}
