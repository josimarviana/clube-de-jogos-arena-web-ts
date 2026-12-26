// Pronto: as versões quebradas do app. Cada uma troca UM arquivo seu por outro, que usa o seu e põe um defeito.
// O caminho "../../../src/..." das versões quebradas não é trocado: só os que o app e os seus testes escrevem.
export interface Quebrado { nome: string; defeito: string; troca: string }

const de = (pasta: string, arquivo: string) =>
  `^(?:\\./|\\.\\./|(?:\\.\\./){1,2}src/)${pasta ? `(?:${pasta}/)?` : ""}${arquivo}(?:\\.tsx?)?$`;
const TABULEIRO = de("", "TabuleiroNativo"), TELA = de("", "TelaDaPartida"), LISTA = de("", "ListaDePartidas");
const MARCADOR = de("truco", "marcador");

export const QUEBRADOS: Quebrado[] = [
  { nome: "arredonda.tsx", troca: TABULEIRO, defeito: "arredonda o lado da casa, e o tabuleiro passa da borda em metade das larguras" },
  { nome: "so-de-brancas.tsx", troca: TABULEIRO, defeito: "ignora o toque de quem joga de pretas" },
  { nome: "lance-em-dobro.tsx", troca: TELA, defeito: "manda cada lance duas vezes" },
  { nome: "recusa-calada.tsx", troca: TELA, defeito: "não mostra que a Arena recusou o lance" },
  { nome: "nao-desliga.tsx", troca: TELA, defeito: "continua ligada à Arena depois que a tela fecha" },
  { nome: "sempre-a-primeira.tsx", troca: LISTA, defeito: "abre sempre a primeira partida da lista" },
  { nome: "correr-caro.ts", troca: MARCADOR, defeito: "faz quem corre entregar o valor pedido" },
  { nome: "onze-de-qualquer-um.ts", troca: MARCADOR, defeito: "deixa a outra dupla decidir a mão de onze" },
  { nome: "passa-do-fim.ts", troca: MARCADOR, defeito: "conta mais de doze pontos" },
];
