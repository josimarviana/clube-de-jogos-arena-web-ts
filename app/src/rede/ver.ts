// Aula 11: veja no navegador a diferença entre segurar a página e esperar com await.
// Rode `npm run dev` e abra http://localhost:5173/espera.html
// A Arena é de mentira (nenhum pedido sai do navegador); o comLimite e o mensagemDoErro são os seus.
import { comLimite, mensagemDoErro } from "./limite.ts";

const relogio = document.querySelector<HTMLOutputElement>("#relogio")!;
const aviso = document.querySelector<HTMLParagraphElement>("#aviso")!;
const botoes = [...document.querySelectorAll<HTMLButtonElement>("button")];

const inicio = performance.now();
setInterval(() => {
  relogio.textContent = ((performance.now() - inicio) / 1000).toFixed(1).replace(".", ",") + " s";
}, 100);

/** Responde depois de ms milissegundos; com ms < 0, nunca. Para de esperar se o sinal for abortado. */
function arenaDeMentira(ms: number, sinal?: AbortSignal): Promise<string> {
  return new Promise((ok, falhar) => {
    if (ms >= 0) setTimeout(() => ok("A mão chegou: 4 de paus, 7 de copas, Ás de espadas."), ms);
    sinal?.addEventListener("abort", () => falhar(sinal.reason));
  });
}

document.querySelector("#bruno")!.addEventListener("click", () => {
  aviso.textContent = "Esperando a Arena...";            // nunca aparece: a página não redesenha durante o while
  let resposta: string | null = null;
  arenaDeMentira(1000).then(r => { resposta = r; });
  const fim = Date.now() + 3000;
  while (resposta === null && Date.now() < fim) {}       // a página congela 3 segundos
  aviso.textContent = `Depois do while: ${resposta}`;    // null, mesmo a Arena respondendo em 1 segundo
});

async function esperar(ms: number) {
  botoes.forEach(b => (b.disabled = true));
  aviso.textContent = "Esperando a Arena...";
  try {
    aviso.textContent = await comLimite(sinal => arenaDeMentira(ms, sinal), 2000);
  } catch (e) {
    aviso.textContent = String(e).includes("aula 11") ? "Escreva o comLimite e o mensagemDoErro em limite.ts." : mensagemDoErro(e);
  } finally {
    botoes.forEach(b => (b.disabled = false));
  }
}
document.querySelector("#await")!.addEventListener("click", () => esperar(1000));
document.querySelector("#nunca")!.addEventListener("click", () => esperar(-1));
