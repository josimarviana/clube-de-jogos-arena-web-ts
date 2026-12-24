// Uma Arena de mentira só com os torneios (aula 28). Serve ao Vitest (site) e ao Jest (celular): não usa nenhum dos dois.
import type { Classificado, DetalheDoTorneio, PontosDaEscola, ResumoDaPartida, RodadaDoTorneio } from "../../contracts/api.ts";

export const BASE_DO_TORNEIO = "https://arena.teste/api/v1";
export interface PedidoAoTorneio { metodo: string; caminho: string; autorizacao: string | null }

const mesa = (id: string, a: string, b: string, vencedores: (0 | 1)[] | null): ResumoDaPartida => ({
  id, jogo: "damas", assentos: [{ numero: 1, apelido: b }, { numero: 0, apelido: a }],
  situacao: vencedores === null ? { terminou: false, vencedores: [] } : { terminou: true, vencedores },
});
const linha = (posicao: number, apelido: string, escola: string | null, pontos: number): Classificado => ({ posicao, apelido, escola, pontos });
const somaDasEscolas = (c: Classificado[]): PontosDaEscola[] => {
  const soma = new Map<string, { pontos: number; jogadores: number }>();
  for (const l of c) {
    if (!l.escola) continue;
    const s = soma.get(l.escola) ?? { pontos: 0, jogadores: 0 };
    soma.set(l.escola, { pontos: s.pontos + l.pontos, jogadores: s.jogadores + 1 });
  }
  return [...soma].sort((a, b) => b[1].pontos - a[1].pontos)
    .map(([escola, s], i) => ({ posicao: i + 1, escola, pontos: s.pontos, jogadores: s.jogadores }));
};

/** Três torneios: um com inscrições abertas, um no meio da rodada 2 e um encerrado. */
export function torneiosDeExemplo(agora: Date) {
  const amanha = new Date(agora.getTime() + 86_400_000).toISOString();
  const ontem = new Date(agora.getTime() - 86_400_000).toISOString();
  const aberto: DetalheDoTorneio = {
    id: "t-aberto", nome: "Copa da Primavera", jogo: "damas", variante: null, formato: "suico", rodadas: 3,
    inicio: amanha, estado: "inscricoes", rodadaAtual: null, inscritos: 3, campeao: null,
    classificacao: [linha(1, "ana", "IFTM Paracatu", 0), linha(2, "beto", "E.E. Afonso Arinos", 0), linha(3, "carla", null, 0)],
    escolas: [],
  };
  aberto.escolas = somaDasEscolas(aberto.classificacao);
  const classificacao = [linha(1, "beto", "E.E. Afonso Arinos", 2), linha(2, "ana", "IFTM Paracatu", 1.5),
    linha(3, "edu", "IFTM Paracatu", 1.5), linha(4, "davi", "E.E. Afonso Arinos", 0.5), linha(5, "carla", null, 0)];
  const andamento: DetalheDoTorneio = {
    id: "t-andamento", nome: "Torneio do Córrego Rico", jogo: "damas", variante: null, formato: "suico", rodadas: 3,
    inicio: ontem, estado: "andamento", rodadaAtual: 2, inscritos: 5, campeao: null,
    classificacao, escolas: somaDasEscolas(classificacao),
  };
  const encerrado: DetalheDoTorneio = {
    ...andamento, id: "t-encerrado", nome: "Copa de Inverno", estado: "encerrado", rodadaAtual: 3, campeao: "beto",
  };
  const rodadas: Record<string, RodadaDoTorneio[]> = {
    "t-aberto": [],
    "t-andamento": [
      { numero: 1, partidas: [mesa("r1m1", "beto", "carla", [0]), mesa("r1m2", "ana", "davi", [])], folgas: ["edu"] },
      { numero: 2, partidas: [mesa("r2m1", "beto", "edu", null), mesa("r2m2", "ana", "carla", [0])], folgas: ["davi"] },
    ],
    "t-encerrado": [],
  };
  return { torneios: [aberto, andamento, encerrado], rodadas };
}

const json = (status: number, corpo?: unknown) => new Response(corpo === undefined ? null : JSON.stringify(corpo),
  { status, headers: { "content-type": status >= 400 ? "application/problem+json" : "application/json" } });
const problema = (status: number, type: string, title: string) => json(status, { type, title, status });

/**
 * O fetch de mentira. POST /sessoes devolve o token "tok-<apelido>"; a inscrição lê quem é pelo token.
 * fechar(id) encerra as inscrições por fora, como se o prazo tivesse passado entre carregar e tocar.
 */
export function arenaDeTorneio(agora = new Date()) {
  const { torneios, rodadas } = torneiosDeExemplo(agora);
  const pedidos: PedidoAoTorneio[] = [];
  const fetchFalso = async (entrada: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(String(entrada));
    const metodo = (init.method ?? "GET").toUpperCase();
    const autorizacao = new Headers(init.headers).get("authorization");
    const caminho = url.pathname.replace(/^\/api\/v1/, "");
    pedidos.push({ metodo, caminho: caminho + url.search, autorizacao });
    if (metodo === "POST" && caminho === "/sessoes") {
      const { apelido } = JSON.parse(String(init.body)) as { apelido: string };
      return json(200, { token: "tok-" + apelido, expiraEm: new Date(agora.getTime() + 3_600_000).toISOString() });
    }
    if (metodo === "GET" && caminho === "/torneios") {
      return json(200, torneios.map(({ inscritos, classificacao, escolas, campeao, ...t }) => t));
    }
    const m = /^\/torneios\/([^/]+)(\/inscricoes|\/rodadas)?$/.exec(caminho);
    const t = m && torneios.find(x => x.id === decodeURIComponent(m[1]!));
    if (!m || !t) return problema(404, "/erros/nao-encontrado", "Torneio não encontrado");
    if (metodo === "GET" && !m[2]) return json(200, t);
    if (metodo === "GET" && m[2] === "/rodadas") return json(200, rodadas[t.id] ?? []);
    if (metodo === "POST" && m[2] === "/inscricoes") {
      if (!autorizacao?.startsWith("Bearer tok-")) return problema(401, "/erros/sem-sessao", "Entre na sua conta");
      const apelido = autorizacao.slice("Bearer tok-".length);
      if (t.estado !== "inscricoes" || agora.getTime() >= Date.parse(t.inicio)) {
        return problema(409, "/erros/inscricoes-encerradas", "Inscrições encerradas");
      }
      if (t.classificacao.some(c => c.apelido === apelido)) return problema(409, "/erros/ja-inscrito", "Você já está inscrito");
      t.classificacao.push({ posicao: t.classificacao.length + 1, apelido, escola: null, pontos: 0 });
      t.inscritos++;
      return json(201, { torneio: t.id, apelido });
    }
    return problema(405, "/erros/metodo", "Método não permitido");
  };
  return {
    fetch: fetchFalso as typeof fetch,
    pedidos,
    torneios,
    fechar(id: string) { const t = torneios.find(x => x.id === id); if (t) t.estado = "andamento"; },
  };
}
