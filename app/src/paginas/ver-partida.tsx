// Aula 18: a partida do Bruno, contra a Carla de mentira.
// Rode `npm run dev` e abra http://localhost:5173/partida.html (a sua está em http://localhost:5173/partidas/treino)
import { createRoot } from "react-dom/client";
import { criarPartidaDeMentira } from "../rede/partida-de-mentira.ts";
import { PartidaDoBruno } from "./PartidaDoBruno.tsx";

const { cliente, acompanhar } = criarPartidaDeMentira();
createRoot(document.querySelector("#raiz")!).render(
  <main><h1>Partida</h1><PartidaDoBruno id="treino" cliente={cliente} acompanhar={acompanhar} /></main>);
