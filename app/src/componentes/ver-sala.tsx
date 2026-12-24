// Aula 15: a mesma sala em duas telas, a do Bruno (key pela posição) e a sua.
// Rode `npm run dev` e abra http://localhost:5173/sala.html
// A sala é de mentira (nenhum pedido sai do navegador); o CartaoDoJogador e a SalaDeEspera são os seus.
import { createRoot } from "react-dom/client";
import type { Jogador } from "../../../contracts/api.ts";
import { SalaDeEspera } from "./SalaDeEspera.tsx";

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const GENTE: Record<string, Jogador> = {
  ana: { apelido: "ana", escola: "Córrego Rico", papel: "jogador", elo: { damas: 1420, xadrez: 1310 } },
  bruno: { apelido: "bruno", escola: "Córrego Rico", papel: "jogador", elo: { damas: 1180 } },
  carla: { apelido: "carla", escola: "Córrego Rico", papel: "jogador", elo: { damas: 1390, truco: 1250 } },
  dani: { apelido: "dani", papel: "jogador", elo: {} },
};

// A tela do Bruno: o mesmo desenho, com a posição no lugar da identidade.
function SalaDoBruno({ jogadores }: { jogadores: Jogador[] }) {
  const emOrdem = [...jogadores].sort((a, b) => a.apelido.localeCompare(b.apelido, "pt-BR"));
  return (
    <ul className="sala">
      {emOrdem.map((j, i) => (
        <li key={i}>
          <article className="cartao">
            <h2>{j.apelido}</h2>
            {j.apelido === "carla" ? <p>Você</p> : (
              <form onSubmit={e => {
                e.preventDefault();
                convidar(j.apelido, String(new FormData(e.currentTarget).get("recado")));
              }}>
                <label>Recado <input name="recado" aria-label={"Recado para " + j.apelido} /></label>
                <button>Convidar</button>
              </form>
            )}
          </article>
        </li>
      ))}
    </ul>
  );
}

function convidar(apelido: string, recado: string) {
  $("#aviso").textContent = `Convite para ${apelido}: ${recado || "(sem recado)"}`;
}

const telaDoBruno = createRoot($("#tela-bruno"));
const telaSua = createRoot($("#tela-sua"), {
  onUncaughtError: () => {
    $("#tela-sua").textContent = "Falta escrever o CartaoDoJogador e a SalaDeEspera (app/src/componentes).";
  },
});

let naSala = [GENTE.bruno!, GENTE.carla!, GENTE.dani!];
function mudar(nova: Jogador[]) {
  naSala = nova;
  telaDoBruno.render(<SalaDoBruno jogadores={naSala} />);
  telaSua.render(<SalaDeEspera jogadores={naSala} meuApelido="carla" aoConvidar={convidar} />);
}

$("#ana").addEventListener("click", () => {
  if (!naSala.includes(GENTE.ana!)) mudar([...naSala, GENTE.ana!]);
});
$("#bruno").addEventListener("click", () => mudar(naSala.filter(j => j !== GENTE.bruno)));
$("#esvaziar").addEventListener("click", () => mudar([]));
mudar(naSala);
