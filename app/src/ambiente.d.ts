// O que o Vite põe em import.meta.env (aula 27). Só o que começa com VITE_ vai para o navegador.
/// <reference types="vite/client" />
interface ImportMetaEnv {
  /** O endereço da API da Arena, por exemplo https://arena.exemplo.com.br/api/v1 */
  readonly VITE_ARENA?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }
