// A Arena recusa o lance, e a tela não conta.
import { TelaDaPartida as Sua, type PropsDaTela } from "../../../src/TelaDaPartida.tsx";
export * from "../../../src/TelaDaPartida.tsx";
export function TelaDaPartida(p: PropsDaTela) {
  const { jogar } = p.cliente;
  return <Sua {...p} cliente={{ ...p.cliente, jogar: jogar && (async (id, envio) => { try { return await jogar(id, envio); } catch { return undefined; } }) }} />;
}
