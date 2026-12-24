// Aula 17: o site do Bruno. Um endereço só para todas as telas, e um cadastro que diz "enviado" para tudo.
// Rode `npm run dev` e abra http://localhost:5173/bruno.html (o seu está em http://localhost:5173)
import { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import type { Cadastro, LinhaDoRanking } from "../../../contracts/api.ts";
import { arenaDeMentira } from "../rede/arena-de-mentira.ts";

function RankingDoBruno() {
  const [linhas, setLinhas] = useState<LinhaDoRanking[]>([]);
  useEffect(() => { arenaDeMentira.ranking("damas").then(setLinhas); }, []);
  return <><h1>Ranking</h1><ol>{linhas.map(l => <li key={l.apelido}>{l.apelido} ({l.elo})</li>)}</ol></>;
}

function CadastroDoBruno() {
  const [enviado, setEnviado] = useState(false);
  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    arenaDeMentira.cadastrar(Object.fromEntries(new FormData(e.currentTarget)) as unknown as Cadastro);   // e a resposta?
    e.currentTarget.reset();
    setEnviado(true);
  }
  return (
    <>
      <h1>Cadastro</h1>
      <form onSubmit={enviar}>
        <input name="apelido" placeholder="Apelido" />
        <input name="email" placeholder="E-mail" />
        <input name="senha" type="password" placeholder="Senha" />
        <button>Cadastrar</button>
      </form>
      {enviado && <p>Cadastro enviado!</p>}
    </>
  );
}

function SiteDoBruno() {
  const [tela, setTela] = useState("inicio");
  return (
    <>
      <div className="menu">
        <button onClick={() => setTela("inicio")}>Início</button>
        <button onClick={() => setTela("ranking")}>Ranking</button>
        <button onClick={() => setTela("cadastro")}>Cadastro</button>
      </div>
      {tela === "inicio" && <h1>Clube de Jogos</h1>}
      {tela === "ranking" && <RankingDoBruno />}
      {tela === "cadastro" && <CadastroDoBruno />}
    </>
  );
}

createRoot(document.querySelector("#raiz")!).render(<SiteDoBruno />);
