// Aula 18: o axe dentro do teste, sem navegador. Devolve um problema por linha, como "button-name: button".
// As cores ficam de fora: o jsdom não desenha a página e não sabe que cor está atrás de cada texto.
// O contraste é conferido no Chromium, em tests/aula18/navegador.test.ts.
import axe from "axe-core";

export async function problemas(elemento: Element = document.body): Promise<string[]> {
  const r = await axe.run(elemento, {
    runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"],
    rules: { "color-contrast": { enabled: false } },
  });
  return r.violations.flatMap(v => v.nodes.map(n => v.id + ": " + n.target.join(" ")));
}
