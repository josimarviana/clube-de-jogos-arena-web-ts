// Aula 17: formulários e validação.
import type { ReactNode } from "react";
import type { Cadastro as DadosDoCadastro } from "../../../contracts/api.ts";

export interface PropsDoCadastro {
  aoEnviar: (dados: DadosDoCadastro) => Promise<void>;
}

/**
 * Um <form> com campos rotulados "Apelido", "E-mail", "Senha" e "Escola" (este opcional) e um botão "Cadastrar".
 * Ao enviar, confira antes de chamar aoEnviar (apelido e e-mail sem os espaços das pontas; a senha, como foi escrita):
 *  - apelido vazio: "Escolha um apelido.";
 *  - apelido fora do formato do contrato: "Use de 3 a 20 letras minúsculas sem acento, números ou _.";
 *  - e-mail sem algo antes e depois do @: "Escreva um e-mail válido.";
 *  - senha com menos de 8 caracteres: "A senha precisa de 8 caracteres ou mais."
 * Cada erro aparece junto do campo, ligado a ele por aria-describedby, e o campo fica com aria-invalid="true".
 * Se houver erros, o foco vai para o primeiro campo errado.
 * Enquanto aoEnviar não termina, o botão fica desabilitado. Se aoEnviar rejeitar, mostre a mensagem do erro num role="alert"
 * (para um TypeError, a do mensagemDoErro da aula 11) e deixe os campos como estavam.
 */
export function Cadastro(props: PropsDoCadastro): ReactNode {
  throw new Error("aula 17: escreva aqui");
}
