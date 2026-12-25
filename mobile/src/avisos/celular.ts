// Aula 24: o único arquivo do app que conhece o expo-notifications. O resto fala em avisos e em partidas.
import type { Aviso } from "./avisador.ts";
import type { Permissao } from "./ConviteDeAviso.tsx";

/** setNotificationHandler: com o app na frente, mostra a faixa e a lista, sem som e sem número no ícone. */
export function prepararAvisos(): void {
  throw new Error("aula 24: escreva aqui");
}

/**
 * scheduleNotificationAsync, para agora, no canal dos avisos (trigger: { channelId }), com data: { partida }.
 * O identifier é a partida: o aviso novo toma o lugar do antigo.
 */
export async function notificar(aviso: Aviso): Promise<void> {
  throw new Error("aula 24: escreva aqui");
}

/** dismissNotificationAsync, com o mesmo identifier. */
export async function retirar(partida: string): Promise<void> {
  throw new Error("aula 24: escreva aqui");
}

/**
 * ler: getPermissionsAsync. granted, ou o PROVISIONAL do iOS, é "concedida"; canAskAgain, "perguntar"; o resto, "negada".
 * pedir: cria o canal (setNotificationChannelAsync) e, só depois dele pronto, requestPermissionsAsync.
 * abrirAjustes: Linking.openSettings, do react-native.
 */
export const permissao: Permissao = {
  ler: async () => { throw new Error("aula 24: escreva aqui"); },
  pedir: async () => { throw new Error("aula 24: escreva aqui"); },
  abrirAjustes: () => { throw new Error("aula 24: escreva aqui"); },
};

/**
 * Chama o ouvinte com a partida do aviso tocado (addNotificationResponseReceivedListener) e também quando foi o toque
 * que abriu o app (getLastNotificationResponseAsync). Confira se data.partida é um texto. Depois de entregar,
 * clearLastNotificationResponseAsync. Devolve a função que para de ouvir.
 */
export function aoTocarNoAviso(ouvinte: (partida: string) => void): () => void {
  throw new Error("aula 24: escreva aqui");
}
