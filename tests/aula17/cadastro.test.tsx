// Aula 17: formulários e validação.
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Cadastro } from "../../app/src/componentes/Cadastro.tsx";

async function preencher(dados: { apelido?: string; email?: string; senha?: string; escola?: string }) {
  const u = userEvent.setup();
  if (dados.apelido) await u.type(screen.getByLabelText("Apelido"), dados.apelido);
  if (dados.email) await u.type(screen.getByLabelText("E-mail"), dados.email);
  if (dados.senha) await u.type(screen.getByLabelText("Senha"), dados.senha);
  if (dados.escola) await u.type(screen.getByLabelText(/Escola/), dados.escola);
  await u.click(screen.getByRole("button", { name: "Cadastrar" }));
  return u;
}

describe("o cadastro", () => {
  it("tem os quatro campos rotulados e a senha escondida", () => {
    render(<Cadastro aoEnviar={vi.fn()} />);
    expect(screen.getByLabelText("Apelido")).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "password");
    expect(screen.getByLabelText(/Escola/)).toBeInTheDocument();
  });
  it("envia os dados quando está tudo certo", async () => {
    const aoEnviar = vi.fn(() => Promise.resolve());
    render(<Cadastro aoEnviar={aoEnviar} />);
    await preencher({ apelido: "ana", email: "ana@escola.br", senha: "12345678", escola: "Instituto Buriti Dourado" });
    expect(aoEnviar).toHaveBeenCalledWith({ apelido: "ana", email: "ana@escola.br", senha: "12345678", escola: "Instituto Buriti Dourado" });
  });
  it("escola em branco não vai no envio", async () => {
    const aoEnviar = vi.fn(() => Promise.resolve());
    render(<Cadastro aoEnviar={aoEnviar} />);
    await preencher({ apelido: "ana", email: "ana@escola.br", senha: "12345678" });
    expect(aoEnviar).toHaveBeenCalledWith({ apelido: "ana", email: "ana@escola.br", senha: "12345678" });
  });
  it("recusa e-mail sem @", async () => {
    const aoEnviar = vi.fn();
    render(<Cadastro aoEnviar={aoEnviar} />);
    await preencher({ apelido: "ana", email: "ana.escola.br", senha: "12345678" });
    expect(aoEnviar).not.toHaveBeenCalled();
    const campo = screen.getByLabelText("E-mail");
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAccessibleDescription("Escreva um e-mail válido.");
  });
  it("recusa senha com menos de 8 caracteres", async () => {
    const aoEnviar = vi.fn();
    render(<Cadastro aoEnviar={aoEnviar} />);
    await preencher({ apelido: "ana", email: "ana@escola.br", senha: "1234567" });
    expect(aoEnviar).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Senha")).toHaveAccessibleDescription("A senha precisa de 8 caracteres ou mais.");
  });
  it("mostra todos os erros de uma vez", async () => {
    render(<Cadastro aoEnviar={vi.fn()} />);
    await preencher({ email: "x", senha: "1" });
    expect(screen.getByLabelText("Apelido")).toHaveAccessibleDescription("Escolha um apelido.");
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Senha")).toHaveAttribute("aria-invalid", "true");
  });
  it("o erro some quando o campo é corrigido e enviado de novo", async () => {
    const aoEnviar = vi.fn(() => Promise.resolve());
    render(<Cadastro aoEnviar={aoEnviar} />);
    const u = await preencher({ apelido: "ana", email: "ana.escola.br", senha: "12345678" });
    await u.clear(screen.getByLabelText("E-mail"));
    await u.type(screen.getByLabelText("E-mail"), "ana@escola.br");
    await u.click(screen.getByRole("button", { name: "Cadastrar" }));
    expect(screen.getByLabelText("E-mail")).not.toHaveAttribute("aria-invalid", "true");
    expect(aoEnviar).toHaveBeenCalledTimes(1);
  });
  it("o botão fica desabilitado enquanto envia, e o erro da Arena aparece", async () => {
    let falhar!: (e: Error) => void;
    render(<Cadastro aoEnviar={() => new Promise((_, b) => { falhar = b; })} />);
    await preencher({ apelido: "ana", email: "ana@escola.br", senha: "12345678" });
    expect(screen.getByRole("button", { name: "Cadastrar" })).toBeDisabled();
    falhar(new Error("Esse apelido já existe."));
    expect(await screen.findByRole("alert")).toHaveTextContent("Esse apelido já existe.");
    expect(screen.getByRole("button", { name: "Cadastrar" })).toBeEnabled();
  });
});

describe("quem preenche não perde tempo", () => {
  const certo = { apelido: "ana", email: "ana@escola.br", senha: "12345678" };

  it("o foco vai para o primeiro campo com erro", async () => {
    render(<Cadastro aoEnviar={vi.fn()} />);
    await preencher({ apelido: "ana", email: "x", senha: "1" });
    expect(screen.getByLabelText("E-mail")).toHaveFocus();
  });
  it.each(["Ana Maria", "an", "josé", "ana-maria"])("recusa o apelido %s antes da Arena", async apelido => {
    const aoEnviar = vi.fn();
    render(<Cadastro aoEnviar={aoEnviar} />);
    await preencher({ ...certo, apelido });
    expect(aoEnviar).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Apelido")).toHaveAccessibleDescription("Use de 3 a 20 letras minúsculas sem acento, números ou _.");
  });
  it.each(["elisa@", "@clube.test", "@"])("recusa o e-mail %s", async email => {
    const aoEnviar = vi.fn();
    render(<Cadastro aoEnviar={aoEnviar} />);
    await preencher({ ...certo, email });
    expect(aoEnviar).not.toHaveBeenCalled();
    expect(screen.getByLabelText("E-mail")).toHaveAccessibleDescription("Escreva um e-mail válido.");
  });
  it("a senha vai como foi escrita, com os espaços", async () => {
    const aoEnviar = vi.fn(() => Promise.resolve());
    render(<Cadastro aoEnviar={aoEnviar} />);
    await preencher({ ...certo, senha: " três torres " });
    expect(aoEnviar).toHaveBeenCalledWith({ ...certo, senha: " três torres " });
  });
  it("se a Arena recusar, o que foi escrito continua nos campos", async () => {
    render(<Cadastro aoEnviar={() => Promise.reject(new Error("Esse apelido já existe."))} />);
    await preencher(certo);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByLabelText("Apelido")).toHaveValue("ana");
    expect(screen.getByLabelText("E-mail")).toHaveValue("ana@escola.br");
  });
  it("Enter duas vezes envia uma vez só", async () => {
    const aoEnviar = vi.fn(() => new Promise<void>(() => {}));
    render(<Cadastro aoEnviar={aoEnviar} />);
    const u = userEvent.setup();
    await u.type(screen.getByLabelText("Apelido"), certo.apelido);
    await u.type(screen.getByLabelText("E-mail"), certo.email);
    await u.type(screen.getByLabelText("Senha"), certo.senha + "{Enter}{Enter}");
    expect(aoEnviar).toHaveBeenCalledTimes(1);
  });
  it("a página não recarrega: a senha não pode ir parar no endereço", () => {
    const { container } = render(<Cadastro aoEnviar={vi.fn()} />);
    expect(fireEvent.submit(container.querySelector("form")!)).toBe(false);   // false: alguém chamou o preventDefault
  });
  it("sem rede, o aviso é em português", async () => {
    render(<Cadastro aoEnviar={() => Promise.reject(new TypeError("Failed to fetch"))} />);
    await preencher(certo);
    expect(await screen.findByRole("alert")).toHaveTextContent("Sem conexão com a Arena.");
  });
});
