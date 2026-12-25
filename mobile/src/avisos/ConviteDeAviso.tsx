// Aula 24: pede a permissão na hora em que ela faz sentido, e sem insistir.
import type { ReactNode } from "react";
import type { Guarda } from "../guarda/guarda.ts";

/** "perguntar": o celular ainda mostra a pergunta. "negada": só nos ajustes do celular. */
export type SituacaoDaPermissao = "concedida" | "perguntar" | "negada";
export interface Permissao {
  ler: () => Promise<SituacaoDaPermissao>;
  pedir: () => Promise<SituacaoDaPermissao>;   // abre a pergunta do sistema
  abrirAjustes: () => void | Promise<void>;
}

export const CHAVE_DO_CONVITE = "arena:convite-de-aviso";

/**
 * Uma faixa com texto e dois botões. Ela lê a permissão ao aparecer e quando o app volta para a frente (AppState).
 *  - "perguntar": "Quer um aviso quando for a sua vez?", com "Quero" (chama permissao.pedir) e "Agora não";
 *  - "negada": "Os avisos deste app estão desligados nos ajustes do celular.", com "Abrir os ajustes" e "Agora não";
 *  - "concedida", ou enquanto a resposta não chega: nada na tela.
 * "Agora não" some com a faixa e guarda isso em CHAVE_DO_CONVITE: ela não volta, nem quando o app abre de novo.
 */
export function ConviteDeAviso(props: { permissao: Permissao; guarda?: Guarda }): ReactNode {
  throw new Error("aula 24: escreva aqui");
}
