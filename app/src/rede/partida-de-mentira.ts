// Aula 18: uma partida de damas de mentira, para jogar sem a Arena. Você tem as brancas, e a Carla responde.
// Ela escolhe entre os lances legais da sua aula 9. Nada sai do navegador, e um F5 recomeça a partida.
import type { EstadoDamas, LanceDamas, Situacao } from "../../../contracts/arena.ts";
import type { Evento, Partida } from "../../../contracts/api.ts";
import { lancesLegais } from "../offline/regras.ts";
import { ErroDaArena } from "./cliente.ts";

const linhaDe = (casa: number) => Math.floor((casa - 1) / 4);
const colunaDe = (casa: number) => ((casa - 1) % 4) * 2 + (linhaDe(casa) % 2 === 0 ? 1 : 0);

/** A posição depois do lance: anda, tira as peças capturadas e coroa. Só para lances legais. */
function depoisDe(e: EstadoDamas, l: LanceDamas): EstadoDamas {
  const t = e.tabuleiro.map(linha => [...linha]);
  let peca = t[linhaDe(l.de)]![colunaDe(l.de)]!;
  let [r, c] = [linhaDe(l.de), colunaDe(l.de)];
  for (const casa of [...(l.paradas ?? []), l.para]) {
    const [r2, c2] = [linhaDe(casa), colunaDe(casa)];
    while (r !== r2) { t[r]![c] = "."; r += Math.sign(r2 - r); c += Math.sign(c2 - c); }
  }
  if (r === (e.vez === 0 ? 0 : 7)) peca = peca.toUpperCase();
  t[r]![c] = peca;
  return { ...e, tabuleiro: t.map(x => x.join("")), vez: e.vez === 0 ? 1 : 0 };
}
const escrever = (l: LanceDamas) => [l.de, ...(l.paradas ?? []), l.para].join(l.captura ? "x" : "-");

export function criarPartidaDeMentira(demoraMs = 1500) {
  let estado: EstadoDamas = {
    jogo: "damas", vez: 0,
    tabuleiro: [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."],
  };
  let situacao: Situacao = { terminou: false, vencedores: [] };
  const eventos: Evento[] = [];
  const ouvintes = new Set<(e: Evento) => void>();
  const jogados = () => eventos.filter(e => e.tipo === "lance").length;
  const recusar = (status: number, type: string, title: string): never => { throw new ErroDaArena({ type, title, status }); };

  function mandar(e: Omit<Evento, "partida" | "numero">): Evento {
    const evento: Evento = { ...e, partida: "treino", numero: eventos.length + 1 };
    eventos.push(evento);
    ouvintes.forEach(f => f(evento));
    return evento;
  }
  function registrar(assento: 0 | 1, l: LanceDamas): Evento {
    const numero = jogados() + 1;
    estado = depoisDe(estado, l);
    const evento = mandar({ tipo: "lance", lance: { numero, assento, lance: { ...l, texto: escrever(l) }, em: new Date().toISOString() } });
    if (lancesLegais(estado).length === 0) {
      situacao = { terminou: true, vencedores: [assento] };
      mandar({ tipo: "fim", situacao });
    } else if (assento === 0) {
      setTimeout(() => {
        const possiveis = lancesLegais(estado);
        registrar(1, possiveis[Math.floor(Math.random() * possiveis.length)]!);
      }, demoraMs);
    }
    return evento;
  }
  const responder = <T>(conta: () => T): Promise<T> => new Promise((cumprir, rejeitar) => setTimeout(() => {
    try { cumprir(conta()); } catch (e) { rejeitar(e); }
  }, Math.min(200, demoraMs)));

  return {
    cliente: {
      partida: (id: string) => responder<Partida>(() => id !== "treino" ? recusar(404, "/erros/partida-desconhecida", "Essa partida não existe") : {
        id, jogo: "damas", numero: jogados(), ultimoEvento: eventos.length, estado, situacao, meuAssento: 0,
        assentos: [{ numero: 0, apelido: "ana" }, { numero: 1, apelido: "carla" }],
      }),
      jogar: (_id: string, envio: { numero: number; lance: unknown }) => responder<Evento>(() => {
        const feito = envio.lance as LanceDamas;
        if (situacao.terminou) recusar(409, "/erros/partida-encerrada", "A partida já acabou");
        if (estado.vez !== 0) recusar(409, "/erros/fora-da-vez", "Não é a sua vez");
        if (envio.numero !== jogados() + 1) recusar(409, "/erros/lance-atrasado", "A partida já andou");
        const legal = lancesLegais(estado).find(l => l.de === feito.de && l.para === feito.para);
        return legal ? registrar(0, legal) : recusar(422, "/erros/lance-ilegal", "Esse lance não vale");
      }),
    },
    /** Como o WebSocket sem "depois": a história toda primeiro, e depois cada evento novo. */
    acompanhar(_partida: string, aoEvento: (e: Evento) => void): () => void {
      eventos.forEach(e => aoEvento(e));
      ouvintes.add(aoEvento);
      return () => { ouvintes.delete(aoEvento); };
    },
  };
}
