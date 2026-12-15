// Contrato da Arena do Córrego Rico, versão 1, em TypeScript (livro 5, aula 5).
// É o mesmo contrato de arena.schema.json; o mesmo arquivo serve ao cliente web, ao app e aos testes.

export type Jogo = "damas" | "xadrez" | "baralho";
export type Assento = number; // 0 = brancas (damas e xadrez) ou o primeiro a jogar (baralho)

export type Naipe = "paus" | "copas" | "espadas" | "ouros";
export type Carta = { valor: number; naipe: Naipe } | { coringa: true }; // valor: 1 = ás ... 13 = rei

export interface LanceDamas {
  jogo: "damas";
  de: number;          // 1 a 32
  para: number;        // 1 a 32
  paradas?: number[];  // casas do meio de uma captura múltipla
  captura?: boolean;
  texto?: string;      // "22-18" ou "27x18x9", preenchido pelo servidor
}

export interface LanceXadrez {
  jogo: "xadrez";
  de: string;          // "e2"
  para: string;        // "e4"
  promocao?: "D" | "T" | "B" | "C";
  texto?: string;      // "Cf3", "e8=D+", preenchido pelo servidor
}

export interface JogadaBaralho {
  jogo: "baralho";
  tipo: string;        // "jogar", "comprar", "trucar", "apostar", "mover"...
  cartas?: Carta[];
  origem?: string;     // "coluna-3"
  destino?: string;    // "fundacao-copas"
  valor?: number;      // uma aposta, por exemplo
  texto?: string;      // "jogar 7♥", preenchido pelo servidor
}

export type Lance = LanceDamas | LanceXadrez | JogadaBaralho;

export interface EnvioDeLance { numero: number; lance: Lance }

export interface EstadoDamas { jogo: "damas"; tabuleiro: string[]; vez: Assento }
export interface EstadoXadrez { jogo: "xadrez"; fen: string; vez: Assento }
export interface EstadoBaralho {
  jogo: "baralho";
  variante: "vinte-e-um" | "paciencia" | "burro" | "cacheta" | "escopa" | "buraco" | "truco" | "poquer";
  jogador: Assento;
  vez: Assento;
  mao: Carta[];
  cartasDosOutros: Record<string, number>;
  mesa: Record<string, (Carta | null)[]>;   // null = carta virada
  placar: Record<string, number>;
  extras?: Record<string, unknown>;
}
export type Estado = EstadoDamas | EstadoXadrez | EstadoBaralho;

export interface Situacao {
  terminou: boolean;
  vencedores: Assento[];   // vazio com terminou = empate
  motivo?: "regras" | "tempo" | "abandono" | "acordo" | "anulada";
  placar?: Record<string, number>;
}

// ---------- conferência em tempo de execução (o que chega da rede é unknown) ----------

const ehObjeto = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const ehInteiro = (x: unknown, min: number, max: number): x is number =>
  typeof x === "number" && Number.isInteger(x) && x >= min && x <= max;
const ehCasaXadrez = (x: unknown): x is string => typeof x === "string" && /^[a-h][1-8]$/.test(x);
const NAIPES: readonly string[] = ["paus", "copas", "espadas", "ouros"];

export function ehCarta(x: unknown): x is Carta {
  if (!ehObjeto(x)) return false;
  if ("coringa" in x) return x.coringa === true && Object.keys(x).length === 1;
  return ehInteiro(x.valor, 1, 13) && typeof x.naipe === "string" && NAIPES.includes(x.naipe);
}

export function ehLance(x: unknown): x is Lance {
  if (!ehObjeto(x)) return false;
  switch (x.jogo) {
    case "damas":
      return ehInteiro(x.de, 1, 32) && ehInteiro(x.para, 1, 32) &&
        (x.paradas === undefined || (Array.isArray(x.paradas) && x.paradas.every(c => ehInteiro(c, 1, 32))));
    case "xadrez":
      return ehCasaXadrez(x.de) && ehCasaXadrez(x.para) &&
        (x.promocao === undefined || ["D", "T", "B", "C"].includes(x.promocao as string));
    case "baralho":
      return typeof x.tipo === "string" && /^[a-z-]+$/.test(x.tipo) &&
        (x.cartas === undefined || (Array.isArray(x.cartas) && x.cartas.every(ehCarta))) &&
        (x.valor === undefined || ehInteiro(x.valor, 0, Number.MAX_SAFE_INTEGER));
    default:
      return false;
  }
}

/** Texto curto para a tela; o servidor manda o texto oficial no campo texto. */
export function descrever(l: Lance): string {
  switch (l.jogo) {
    case "damas": {
      const casas = [l.de, ...(l.paradas ?? []), l.para];
      return casas.join(l.captura ? "x" : "-");
    }
    case "xadrez":
      return l.de + l.para + (l.promocao ? "=" + l.promocao : "");
    case "baralho":
      return [l.tipo, l.origem, l.destino, ...(l.cartas ?? []).map(c => ("coringa" in c ? "*" : `${c.valor} de ${c.naipe}`)),
        l.valor ? String(l.valor) : ""].filter(Boolean).join(" ");
    default: {
      const nunca: never = l;   // se entrar um quarto jogo, o compilador aponta aqui
      return nunca;
    }
  }
}
