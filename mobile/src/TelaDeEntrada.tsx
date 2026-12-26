// Aula 23: entrar na Arena pelo celular.
import type { ReactNode } from "react";

export interface PropsDaEntrada {
  entrar: (apelido: string, senha: string) => Promise<void>;   // o entrar do ClienteArena
  aoEntrar: () => void;
}

/**
 * Dois TextInput com accessibilityLabel "Apelido" e "Senha" (a senha com secureTextEntry, o apelido sem
 * correção nem maiúscula automática) e um botão "Entrar" (accessibilityRole="button").
 * Entrar chama entrar(apelido, senha); deu certo, aoEntrar(); deu errado, mostre "Apelido ou senha não conferem."
 * A culpa nem sempre é da senha: num TypeError ou TempoEsgotado, mostre o mensagemDoErro (aula 11); num ErroDaArena com
 * status de 500 em diante, "A Arena está com problemas. Tente daqui a pouco."
 * Enquanto espera a resposta, o botão fica desligado (accessibilityState={{ disabled: true }}) e não manda de novo.
 * Aula 25: a tela fica num ScrollView, com keyboardShouldPersistTaps="handled", e o erro é um Anunciado urgente.
 */
export function TelaDeEntrada(props: PropsDaEntrada): ReactNode {
  throw new Error("aula 23: escreva aqui");
}
