// Aula 27: avisa da versão nova e fecha a porta só para quem não consegue mais conversar com a Arena.
import type { ReactNode } from "react";

export interface PropsDaPorta {
  instalada: string;                    // a do app.json
  buscar: () => Promise<unknown>;       // o buscarVersoes
  aoAtualizar: () => void;
  children: ReactNode;                  // o app
}

/**
 * Mostra os children na hora e pergunta a versão uma vez, ao abrir. Se a pergunta falhar, nada muda.
 *  - "tem-nova": os children e, embaixo, "Há uma versão nova do app.", com os botões "Ver como atualizar" (aoAtualizar) e "Agora não";
 *  - "precisa-atualizar": no lugar dos children, o título "Atualize o app", o porquê e o botão "Ver como atualizar".
 */
export function PortaDeVersao({ instalada, buscar, aoAtualizar, children }: PropsDaPorta): ReactNode {
  throw new Error("aula 27: escreva aqui");
}
