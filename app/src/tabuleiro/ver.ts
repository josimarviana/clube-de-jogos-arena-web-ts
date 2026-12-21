// Aula 8: veja no navegador o tabuleiro que você escreveu.
// Rode `npm run dev` e abra http://localhost:5173/tabuleiro.html
// A página só move a peça de um lugar para outro e alterna a vez; as regras entram na aula 9.
import type { EstadoDamas, LanceDamas } from "../../../contracts/arena.ts";
import { desenharTabuleiro } from "./desenhar.ts";

const svg = document.querySelector<SVGSVGElement>("#tabuleiro")!;
const lances = document.querySelector<HTMLOListElement>("#lances")!;

let estado: EstadoDamas = {
  jogo: "damas",
  tabuleiro: [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."],
  vez: 0,
};

/** A linha e a coluna de uma casa de 1 a 32, na numeração do livro 1. */
function ondeFica(casa: number): [number, number] {
  const linha = Math.floor((casa - 1) / 4);
  const coluna = ((casa - 1) % 4) * 2 + (linha % 2 === 0 ? 1 : 0);
  return [linha, coluna];
}

function mover(lance: LanceDamas): void {
  const linhas = estado.tabuleiro.map(l => [...l]);
  const [l1, c1] = ondeFica(lance.de);
  const [l2, c2] = ondeFica(lance.para);
  linhas[l2]![c2] = linhas[l1]![c1]!;
  linhas[l1]![c1] = ".";
  estado = { ...estado, tabuleiro: linhas.map(l => l.join("")), vez: estado.vez === 0 ? 1 : 0 };
  const item = document.createElement("li");
  item.textContent = `${lance.de}-${lance.para}`;
  lances.append(item);
  desenhar();
}

function desenhar(): void {
  try {
    desenharTabuleiro(svg, estado, mover);
  } catch (erro) {
    const aviso = document.createElement("p");
    aviso.className = "erro";
    aviso.textContent = `O tabuleiro ainda não desenha: ${(erro as Error).message}`;
    svg.replaceWith(aviso);
  }
}

desenhar();
