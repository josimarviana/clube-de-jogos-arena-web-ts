// A casa cresce até meio ponto: em metade das telas, as oito colunas não cabem.
import { TabuleiroNativo as Seu, type PropsDoTabuleiro } from "../../../src/TabuleiroNativo.tsx";
export type { PropsDoTabuleiro };
export const TabuleiroNativo = (p: PropsDoTabuleiro) => <Seu {...p} largura={Math.round(p.largura / 8) * 8} />;
