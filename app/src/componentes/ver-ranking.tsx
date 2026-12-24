// Aula 16: o ranking na tela do Bruno, que pisca, e na sua.
// Rode `npm run dev` e abra http://localhost:5173/ranking.html
// A Arena é de mentira e mora aqui dentro; o PainelDoRanking e o Ranking da segunda tela são os seus.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { Jogo } from "../../../contracts/arena.ts";
import type { LinhaDoRanking } from "../../../contracts/api.ts";
import { PainelDoRanking } from "./PainelDoRanking.tsx";

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;

// ---- A Arena de mentira ----
const elo: Record<Jogo, Record<string, number>> = {
  damas: { ana: 1420, carla: 1405, bruno: 1180 },
  xadrez: { carla: 1380, ana: 1310, dani: 1200 },
  baralho: { bruno: 1290, carla: 1250 },
};
let noAr = true;
let espera = 300;

function ranking(jogo: Jogo, tela: string): Promise<LinhaDoRanking[]> {
  const conta = $(`#pedidos-${tela}`);
  conta.textContent = String(Number(conta.textContent) + 1);
  // Os outros jogos respondem logo; o de damas é o que demora quando a Arena está lenta.
  const ms = jogo === "damas" ? espera : 300;
  return new Promise((cumprir, rejeitar) => setTimeout(() => {
    if (!noAr) { rejeitar(new TypeError("Failed to fetch")); return; }
    cumprir(Object.entries(elo[jogo]).sort((a, b) => b[1] - a[1])
      .map(([apelido, elo], i) => ({ posicao: i + 1, apelido, elo, partidas: 10 })));
  }, ms));
}

// ---- A tela do Bruno ----
interface PropsDoBruno { jogo: Jogo; carregar: (jogo: Jogo) => Promise<LinhaDoRanking[]> }

function RankingDoBruno({ jogo, carregar }: PropsDoBruno) {
  const [linhas, setLinhas] = useState<LinhaDoRanking[]>([]);
  useEffect(() => {
    setLinhas([]);
    carregar(jogo).then(setLinhas);
  }, [jogo, carregar]);
  return <ol>{linhas.map(l => <li key={l.apelido}>{l.apelido} ({l.elo})</li>)}</ol>;
}

function useAgora(): string {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(relogio);
  }, []);
  return agora.toLocaleTimeString("pt-BR");
}

function PaginaDoBruno() {
  const agora = useAgora();
  const [jogo, setJogo] = useState<Jogo>("damas");
  return (
    <>
      <p>Agora são {agora}</p>
      <div>
        <button onClick={() => setJogo("damas")}>Damas</button>
        <button onClick={() => setJogo("xadrez")}>Xadrez</button>
        <button onClick={() => setJogo("baralho")}>Baralho</button>
      </div>
      <h2>Ranking de {jogo}</h2>
      <RankingDoBruno jogo={jogo} carregar={j => ranking(j, "bruno")} />
    </>
  );
}

// ---- A sua: a página tem o mesmo relógio e a mesma função escrita na hora ----
function PaginaSua() {
  const agora = useAgora();
  return (
    <>
      <p>Agora são {agora}</p>
      <PainelDoRanking carregar={j => ranking(j, "sua")} aCada={5000} />
    </>
  );
}

createRoot($("#tela-bruno")).render(<PaginaDoBruno />);
createRoot($("#tela-sua"), {
  onUncaughtError: () => {
    $("#tela-sua").textContent = "Falta escrever o Ranking e o PainelDoRanking (app/src/componentes).";
  },
}).render(<PaginaSua />);

$("#vitoria").addEventListener("click", () => { elo.damas.carla! += 10; elo.damas.ana! -= 10; });
$("#lenta").addEventListener("click", e => {
  espera = espera === 300 ? 2500 : 300;
  (e.currentTarget as HTMLElement).setAttribute("aria-pressed", String(espera !== 300));
});
$("#fora").addEventListener("click", e => {
  noAr = !noAr;
  (e.currentTarget as HTMLElement).setAttribute("aria-pressed", String(!noAr));
});
