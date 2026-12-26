// Aula 12: o cliente HTTP da Arena. O token fica só na memória: nada de localStorage.
import type { EnvioDeLance } from "../../../contracts/arena.ts";
import type { Cadastro, Evento, Jogador, LanceJogado, LinhaDoRanking, NovaPartida, Partida, Problema, ResumoDaPartida, DetalheDoTorneio, Inscricao, RodadaDoTorneio, Torneio } from "../../../contracts/api.ts";

/** Uma resposta de erro da Arena (application/problem+json). */
export class ErroDaArena extends Error {
  readonly problema: Problema;
  constructor(problema: Problema) {
    super(problema.title);
    this.problema = problema;
  }
}

export interface OpcoesDoCliente {
  fetch?: typeof fetch;            // os testes passam um fetch falso
  aoSairDaSessao?: () => void;     // chamado quando a Arena responde 401
}

/**
 * Fala com a Arena em base (ex.: "http://localhost:8080/api/v1"). Rotas:
 *  POST /jogadores (cadastrar), POST /sessoes (entrar: devolve { token, expiraEm }), GET /jogadores/{apelido} (eu: o apelido de quem entrou),
 *  GET /partidas?pagina=N, GET /partidas/{id}, POST /partidas, POST /partidas/{id}/lances,
 *  GET /ranking?jogo=damas.
 * O jogar manda o número do lance novo (o primeiro é 1) e devolve o Evento que a Arena registrou.
 * Depois de entrar, mande Authorization: Bearer <token> em tudo.
 * Resposta 401: esqueça o token, chame aoSairDaSessao e rejeite com ErroDaArena.
 * Outras respostas de erro: rejeite com ErroDaArena carregando o problema que veio no corpo.
 */
export class ClienteArena {
  constructor(base: string, opcoes: OpcoesDoCliente = {}) {
    throw new Error("aula 12: escreva aqui");
  }
  get entrou(): boolean { throw new Error("aula 12: escreva aqui"); }
  cadastrar(c: Cadastro): Promise<Jogador> { throw new Error("aula 12: escreva aqui"); }
  entrar(apelido: string, senha: string): Promise<void> { throw new Error("aula 12: escreva aqui"); }
  sair(): void { throw new Error("aula 12: escreva aqui"); }
  eu(): Promise<Jogador> { throw new Error("aula 12: escreva aqui"); }
  /** Aula 27: GET /jogadores/{apelido}, para o perfil de qualquer pessoa. */
  jogador(apelido: string): Promise<Jogador> { throw new Error("aula 27: escreva aqui"); }
  partidas(pagina?: number): Promise<ResumoDaPartida[]> { throw new Error("aula 12: escreva aqui"); }
  partida(id: string): Promise<Partida> { throw new Error("aula 12: escreva aqui"); }
  criar(nova: NovaPartida): Promise<Partida> { throw new Error("aula 12: escreva aqui"); }
  jogar(id: string, envio: EnvioDeLance): Promise<Evento> { throw new Error("aula 12: escreva aqui"); }
  /** Aula 23: GET /partidas/{id}/lances, para conferir um lance repetido (aula 22). */
  lances(id: string): Promise<LanceJogado[]> { throw new Error("aula 23: escreva aqui"); }
  ranking(jogo: string): Promise<LinhaDoRanking[]> { throw new Error("aula 12: escreva aqui"); }
  // Aula 28: os torneios. GET /torneios, GET /torneios/{id}, POST /torneios/{id}/inscricoes, GET /torneios/{id}/rodadas.
  torneios(): Promise<Torneio[]> { throw new Error("aula 28: escreva aqui"); }
  torneio(id: string): Promise<DetalheDoTorneio> { throw new Error("aula 28: escreva aqui"); }
  inscrever(id: string): Promise<Inscricao> { throw new Error("aula 28: escreva aqui"); }
  rodadas(id: string): Promise<RodadaDoTorneio[]> { throw new Error("aula 28: escreva aqui"); }
}
