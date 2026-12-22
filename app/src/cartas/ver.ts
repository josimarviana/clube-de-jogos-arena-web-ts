// Aula 10: veja no navegador a mão de cartas que você escreveu.
// Rode `npm run dev` e abra http://localhost:5173/cartas.html
// O estado é o exemplo de truco do contrato, visto do assento 2. A página não fala com a Arena:
// só mostra as jogadas que seriam enviadas.
import type { EstadoBaralho } from "../../../contracts/arena.ts";
import truco from "../../../contracts/exemplos/EstadoBaralho-01-truco.json" with { type: "json" };
import { desenharMao } from "./mao.ts";

const raiz = document.querySelector<HTMLElement>("#mao")!;
const jogadas = document.querySelector<HTMLOListElement>("#jogadas")!;

try {
  desenharMao(raiz, truco as EstadoBaralho, jogada => {
    const item = document.createElement("li");
    item.textContent = JSON.stringify(jogada);
    jogadas.append(item);
  });
} catch (erro) {
  const aviso = document.createElement("p");
  aviso.className = "erro";
  aviso.textContent = `A mão ainda não desenha: ${(erro as Error).message}`;
  raiz.replaceWith(aviso);
}
