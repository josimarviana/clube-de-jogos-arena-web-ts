// Um toque, dois pedidos à Arena.
import { TelaDaPartida as Sua, type PropsDaTela } from "../../../src/TelaDaPartida.tsx";
export * from "../../../src/TelaDaPartida.tsx";
export function TelaDaPartida(p: PropsDaTela) {
  const { jogar } = p.cliente;
  return <Sua {...p} cliente={{ ...p.cliente, jogar: jogar && (async (id, envio) => { await jogar(id, envio); return jogar(id, envio); }) }} />;
}
