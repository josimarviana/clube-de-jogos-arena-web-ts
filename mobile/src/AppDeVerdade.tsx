// Aula 20: o app de verdade, para o Expo. Aulas 22 a 24: a guarda do celular, a Arena e os avisos.
import type { ReactNode } from "react";

/**
 * O app que o Expo abre: troque o Treino por ele no index.ts.
 * Aula 20: o App com a arenaDeTreino, de ./arenaDeTreino.ts, que já vem pronta.
 * Aula 23: a Arena de verdade. Pegue o endereço da Arena de process.env.EXPO_PUBLIC_ARENA
 * (aula 27: nada de chave nem senha aqui; só variáveis EXPO_PUBLIC_, que vão no pacote de qualquer jeito).
 * Use conectar() para ter o cliente e o acompanhar, e a TelaDeEntrada antes das partidas. Ao entrar, abra o Correio
 * com o apelido, ligue-o e monte o cliente do App com o clienteDoApp(). No aoSairDaSessao, volte à TelaDeEntrada.
 * Aula 24: chame prepararAvisos() fora do componente. Ao entrar, abra o Avisador com o notificar, o retirar, a guarda e o
 * apelido, crie a Vigia, passe-a ao clienteDoApp() e entregue os avisos ao App. Ao sair da sessão, pare a vigia.
 * Aula 27: sem EXPO_PUBLIC_ARENA, lance um erro que diga isso, fora do componente. Ponha tudo dentro da PortaDeVersao, com a versão
 * de ../app.json, o buscarVersoes() e, no aoAtualizar, o Linking.openURL() com o endereço do site do clube.
 * Aula 22: o AsyncStorage (@react-native-async-storage/async-storage) já tem a forma de uma Guarda. Embrulhe-o com
 * emOrdem(), fora do componente, e passe a guarda ao App.
 */
export function AppDeVerdade(): ReactNode {
  throw new Error("aula 20: escreva aqui");
}
