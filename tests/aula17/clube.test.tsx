// Aula 17: as rotas do clube. Cada tela tem um endereço.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, useLocation, useNavigate } from "react-router";
import { Clube, type ArenaDoClube } from "../../app/src/paginas/Clube.tsx";
import { ErroDaArena } from "../../app/src/rede/cliente.ts";
import type { Jogador } from "../../contracts/api.ts";

const jogador = (apelido: string): Jogador => ({ apelido, papel: "jogador", elo: { damas: 1200 } });

function arena(troca: Partial<ArenaDoClube> = {}): ArenaDoClube {
  return {
    ranking: vi.fn(async () => [{ posicao: 1, apelido: "ana", elo: 1420, partidas: 10 }]),
    perfil: vi.fn(async (apelido: string) => jogador(apelido)),
    cadastrar: vi.fn(async d => jogador(d.apelido)),
    ...troca,
  };
}

/** A barra de endereço e os botões do navegador, que no teste não existem. */
let ir: (para: string) => void, voltar: () => void;
function Navegador() {
  const navegar = useNavigate();
  ir = para => { navegar(para); };
  voltar = () => { navegar(-1); };
  return <output data-testid="endereco">{useLocation().pathname}</output>;
}
const endereco = () => screen.getByTestId("endereco").textContent;
const titulo = () => screen.getByRole("heading", { level: 1 });

async function abrir(caminho: string, a = arena()) {
  await act(async () => { render(<MemoryRouter initialEntries={[caminho]}><Clube arena={a} /><Navegador /></MemoryRouter>); });
  return a;
}
async function preencher() {
  const u = userEvent.setup();
  await u.type(screen.getByLabelText("Apelido"), "elisa");
  await u.type(screen.getByLabelText("E-mail"), "elisa@clube.test");
  await u.type(screen.getByLabelText("Senha"), "três torres no canto");
  await u.click(screen.getByRole("button", { name: "Cadastrar" }));
}

beforeEach(() => { document.title = ""; });

describe("cada tela tem um endereço", () => {
  it("o início tem o menu com três links, e marca onde a pessoa está", async () => {
    await abrir("/");
    const menu = screen.getByRole("navigation");
    const links = [...menu.querySelectorAll("a")].map(a => [a.textContent, a.getAttribute("href"), a.getAttribute("aria-current")]);
    expect(links).toEqual([["Início", "/", "page"], ["Ranking", "/ranking", null], ["Cadastro", "/cadastro", null]]);
  });
  it("o clique no menu troca a tela e o endereço", async () => {
    await abrir("/");
    await userEvent.click(screen.getByRole("link", { name: "Ranking" }));
    expect(endereco()).toBe("/ranking");
    expect(titulo()).toHaveTextContent("Ranking");
    expect(await screen.findByText("ana (1420)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ranking" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Início" })).not.toHaveAttribute("aria-current");
  });
  it("Voltar desfaz a última navegação", async () => {
    await abrir("/");
    await userEvent.click(screen.getByRole("link", { name: "Ranking" }));
    await userEvent.click(screen.getByRole("link", { name: "Cadastro" }));
    await act(async () => voltar());
    expect(titulo()).toHaveTextContent("Ranking");
  });
  it("o endereço direto abre a tela certa", async () => {
    await abrir("/cadastro");
    expect(screen.getByRole("button", { name: "Cadastrar" })).toBeInTheDocument();
  });
  it("um endereço que não existe diz isso e mostra a saída", async () => {
    await abrir("/rankin");
    expect(titulo()).toHaveTextContent("Página não encontrada");
    await userEvent.click(screen.getByRole("link", { name: "Voltar ao início" }));
    expect(endereco()).toBe("/");
  });
  it("a aba do navegador ganha o título de cada tela", async () => {
    await abrir("/ranking");
    expect(document.title).toBe("Ranking · Arena do Córrego Rico");
    await act(async () => ir("/jogadores/ana"));
    expect(document.title).toBe("Perfil de ana · Arena do Córrego Rico");
  });
  it("ao trocar de tela, o foco vai para o título; ao chegar, não", async () => {
    await abrir("/");
    expect(document.body).toHaveFocus();
    await userEvent.click(screen.getByRole("link", { name: "Cadastro" }));
    expect(titulo()).toHaveTextContent("Cadastro");
    expect(titulo()).toHaveFocus();
  });
});

describe("o perfil", () => {
  it("pede à Arena o jogador que está no endereço", async () => {
    const a = await abrir("/jogadores/ana");
    expect(vi.mocked(a.perfil).mock.calls.map(c => c[0])).toEqual(["ana"]);
    expect(titulo()).toHaveTextContent("Perfil de ana");
    expect(screen.getByText("damas: 1200")).toBeInTheDocument();
  });
  it("diz que está procurando enquanto a resposta não vem", async () => {
    await abrir("/jogadores/ana", arena({ perfil: () => new Promise(() => {}) }));
    expect(screen.getByText("Procurando…")).toBeInTheDocument();
  });
  it("avisa quando ninguém usa o apelido", async () => {
    await abrir("/jogadores/zeca", arena({ perfil: async () => { throw new ErroDaArena({ type: "/erros/nao-encontrado", title: "Não encontrado", status: 404 }); } }));
    expect(screen.getByRole("alert")).toHaveTextContent("Ninguém no clube usa o apelido zeca.");
  });
  it("sem rede, não diz que a pessoa não existe", async () => {
    await abrir("/jogadores/ana", arena({ perfil: async () => { throw new TypeError("Failed to fetch"); } }));
    expect(screen.getByRole("alert")).toHaveTextContent("Não deu para carregar o perfil. Tente de novo.");
  });
  it("a resposta atrasada de outra pessoa não aparece", async () => {
    const pedidos = new Map<string, (j: Jogador) => void>();
    await abrir("/jogadores/ana", arena({ perfil: apelido => new Promise(ok => { pedidos.set(apelido, ok); }) }));
    await act(async () => ir("/jogadores/bruno"));
    await act(async () => pedidos.get("bruno")!({ ...jogador("bruno"), elo: { damas: 1180 } }));
    await act(async () => pedidos.get("ana")!(jogador("ana")));
    expect(screen.getByText("damas: 1180")).toBeInTheDocument();
    expect(screen.queryByText("damas: 1200")).toBeNull();
  });
  it("ao trocar de pessoa, o cartão da anterior sai na hora", async () => {
    await abrir("/jogadores/ana", arena({ perfil: apelido => apelido === "ana" ? Promise.resolve(jogador("ana")) : new Promise(() => {}) }));
    await act(async () => ir("/jogadores/bruno"));
    expect(screen.queryByText("damas: 1200")).toBeNull();
    expect(screen.getByText("Procurando…")).toBeInTheDocument();
  });
});

describe("depois do cadastro", () => {
  it("abre o perfil de quem se cadastrou", async () => {
    const a = await abrir("/cadastro");
    await preencher();
    expect(a.cadastrar).toHaveBeenCalledWith({ apelido: "elisa", email: "elisa@clube.test", senha: "três torres no canto" });
    expect(endereco()).toBe("/jogadores/elisa");
    expect(titulo()).toHaveTextContent("Perfil de elisa");
  });
  it("Voltar não cai no formulário já enviado", async () => {
    await abrir("/");
    await userEvent.click(screen.getByRole("link", { name: "Cadastro" }));
    await preencher();
    await act(async () => voltar());
    expect(endereco()).toBe("/");
  });
  it("se a Arena recusar, fica no cadastro com o aviso", async () => {
    await abrir("/cadastro", arena({ cadastrar: async () => { throw new ErroDaArena({ type: "/erros/apelido-em-uso", title: "Esse apelido já tem dono", status: 409 }); } }));
    await preencher();
    expect(endereco()).toBe("/cadastro");
    expect(screen.getByRole("alert")).toHaveTextContent("Esse apelido já tem dono");
  });
});
