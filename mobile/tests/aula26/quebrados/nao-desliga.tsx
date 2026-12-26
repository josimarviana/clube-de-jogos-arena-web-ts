// A tela fecha, e a conexão com a Arena continua aberta.
import { useCallback } from "react";
import { TelaDaPartida as Sua, type PropsDaTela } from "../../../src/TelaDaPartida.tsx";
export * from "../../../src/TelaDaPartida.tsx";
export function TelaDaPartida(p: PropsDaTela) {
  const { acompanhar } = p;
  const sem = useCallback<NonNullable<typeof acompanhar>>((...a) => { acompanhar!(...a); return () => {}; }, [acompanhar]);
  return <Sua {...p} acompanhar={acompanhar && sem} />;
}
