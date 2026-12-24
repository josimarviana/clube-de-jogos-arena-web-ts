// A entrada do app web. Rode com: npm run dev
// Na aula 17, ela mostra o seu Clube com uma Arena de mentira. Na aula 27, você a liga à Arena de verdade.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Clube } from "./paginas/Clube.tsx";
import { arenaDeMentira } from "./rede/arena-de-mentira.ts";

const raiz = document.getElementById("raiz")!;
createRoot(raiz, {
  onUncaughtError: e => {
    console.error(e);
    raiz.textContent = "Falta escrever o Clube (aula 17), ou uma das partes que ele usa: Cadastro, CartaoDoJogador, PainelDoRanking e Ranking.";
  },
}).render(<StrictMode><BrowserRouter><Clube arena={arenaDeMentira} /></BrowserRouter></StrictMode>);
