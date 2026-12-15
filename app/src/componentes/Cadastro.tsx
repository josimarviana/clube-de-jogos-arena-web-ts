// Aula 17: formulários e validação.
import type { ReactNode } from "react";
import type { Cadastro as DadosDoCadastro } from "../../../contracts/api.ts";

export interface PropsDoCadastro {
  aoEnviar: (dados: DadosDoCadastro) => Promise<void>;
}

/**
 * Um <form> com campos rotulados "Apelido", "E-mail", "Senha" e "Escola" (este opcional) e um botão "Cadastrar".
 * Ao enviar, confira antes de chamar aoEnviar:
 *  - apelido vazio: "Escolha um apelido.";
 *  - e-mail sem @: "Escreva um e-mail válido.";
 *  - senha com menos de 8 caracteres: "A senha precisa de 8 caracteres ou mais."
 * Cada erro aparece junto do campo, ligado a ele por aria-describedby, e o campo fica com aria-invalid="true".
 * Enquanto aoEnviar não termina, o botão fica desabilitado. Se aoEnviar rejeitar, mostre a mensagem num role="alert".
 */
export function Cadastro(props: PropsDoCadastro): ReactNode {
  throw new Error("aula 17: escreva aqui");
}
