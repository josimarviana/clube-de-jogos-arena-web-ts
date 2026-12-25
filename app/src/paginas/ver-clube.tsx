// Aulas 17 e 18: o seu Clube com uma Arena e uma partida de mentira (/partidas/treino).
// O main.tsx chama este arquivo até a aula 27, e o tests/aula18/navegador.test.ts o usa sempre.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Clube } from "./Clube.tsx";
import { arenaDeMentira } from "../rede/arena-de-mentira.ts";
import { criarPartidaDeMentira } from "../rede/partida-de-mentira.ts";

const partidas = criarPartidaDeMentira();
const raiz = document.getElementById("raiz")!;
createRoot(raiz, {
  onUncaughtError: e => {
    console.error(e);
    raiz.textContent = "Falta escrever o Clube (aula 17), ou uma das partes que ele usa: Cadastro, CartaoDoJogador, PainelDoRanking, Ranking e PaginaDaPartida (aula 18).";
  },
}).render(<StrictMode><BrowserRouter><Clube arena={arenaDeMentira} partidas={partidas} /></BrowserRouter></StrictMode>);
