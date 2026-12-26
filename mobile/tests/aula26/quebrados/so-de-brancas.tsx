// O toque de quem joga de pretas não faz nada.
import { TabuleiroNativo as Seu, type PropsDoTabuleiro } from "../../../src/TabuleiroNativo.tsx";
export type { PropsDoTabuleiro };
export const TabuleiroNativo = (p: PropsDoTabuleiro) => <Seu {...p} aoLance={l => { if (p.estado.vez === 0) p.aoLance(l); }} />;
