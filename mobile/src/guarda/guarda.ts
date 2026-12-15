// Pronto, não precisa mudar: a forma de um armazenamento de chave e valor no celular.
// O AsyncStorage do React Native tem estes mesmos três métodos; nos testes, use guardaNaMemoria().

export interface Guarda {
  getItem(chave: string): Promise<string | null>;
  setItem(chave: string, valor: string): Promise<void>;
  removeItem(chave: string): Promise<void>;
}

/** Uma guarda que vive só na memória: some quando o app fecha de verdade, mas serve para os testes. */
export function guardaNaMemoria(inicial: Record<string, string> = {}): Guarda & { dados: Map<string, string> } {
  const dados = new Map(Object.entries(inicial));
  return {
    dados,
    getItem: async c => dados.get(c) ?? null,
    setItem: async (c, v) => { dados.set(c, v); },
    removeItem: async c => { dados.delete(c); },
  };
}
