// @vitest-environment node
// Aula 27: publicar. O build leva o endereço da Arena e nada de segredo; o app do celular tem nome de loja.
import { describe, expect, test } from "vitest";
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const RAIZ = resolve(import.meta.dirname, "../..");
const ENDERECO = "https://arena.exemplo.test/api/v1";
const SEGREDO = "nao-pode-vazar-27";
const ENFEITE = "ninguem-usa-esta-27";       // tem VITE_ no nome, mas nenhum código precisa dela

function arquivos(pasta: string, filtro: RegExp): string[] {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).flatMap(nome => {
    const caminho = join(pasta, nome);
    if (nome === "node_modules") return [];
    return statSync(caminho).isDirectory() ? arquivos(caminho, filtro) : filtro.test(nome) ? [caminho] : [];
  });
}
const PERIGOSOS: [string, RegExp][] = [
  ["chave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["token JWT", /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./],
  ["chave de API", /\b(sk|pk)_(live|test)_[A-Za-z0-9]{8,}|\bAKIA[0-9A-Z]{16}\b|\bghp_[A-Za-z0-9]{20,}/],
];

describe("o build do site", () => {
  test("leva o endereço da Arena, e nem o segredo, nem o seu computador, nem a Arena de mentira", { timeout: 120_000 }, async () => {
    const { build } = await import("vite");
    const saida = mkdtempSync(join(tmpdir(), "dist-"));
    const antes = { ...process.env };
    process.env.VITE_ARENA = ENDERECO;
    process.env.ARENA_JWT_SEGREDO = SEGREDO;
    process.env.VITE_ENFEITE = ENFEITE;
    try {
      await build({ root: join(RAIZ, "app"), configFile: false, logLevel: "silent", mode: "production",
        build: { outDir: saida, emptyOutDir: true, sourcemap: false } });
    } finally {
      for (const k of ["VITE_ARENA", "ARENA_JWT_SEGREDO", "VITE_ENFEITE"]) if (antes[k] === undefined) delete process.env[k]; else process.env[k] = antes[k];
    }
    const tudo = arquivos(saida, /\.(js|html|css|json|map)$/).map(f => readFileSync(f, "utf8")).join("\n");
    expect(tudo.includes(ENDERECO)).toBe(true);
    expect(tudo.includes(SEGREDO)).toBe(false);
    expect(tudo.includes(ENFEITE)).toBe(false);                                       // import.meta.env inteiro leva tudo o que é VITE_
    expect(tudo.match(/(localhost|127\.0\.0\.1):\d+/g) ?? []).toEqual([]);            // o roteador traz "http://localhost" sem porta, e não o chama
    expect(tudo.includes("Esse apelido já tem dono")).toBe(false);                    // frase da arena-de-mentira.ts
    for (const [nome, padrao] of PERIGOSOS) expect([nome, padrao.test(tudo)]).toEqual([nome, false]);
  });
  test("o código do site só lê do ambiente o que pode ir para o navegador", () => {
    for (const f of arquivos(join(RAIZ, "app/src"), /\.tsx?$/)) {
      const texto = readFileSync(f, "utf8");
      const nome = f.slice(RAIZ.length + 1);
      expect([nome, /process\.env/.test(texto)]).toEqual([nome, false]);
      for (const m of texto.matchAll(/import\.meta\.env\.([A-Za-z_]+)/g)) {
        expect([nome, m[1], /^(VITE_\w+|MODE|DEV|PROD|BASE_URL)$/.test(m[1]!)]).toEqual([nome, m[1], true]);
      }
    }
  });
  test("o .env fica fora do Git", () => {
    const linhas = readFileSync(join(RAIZ, ".gitignore"), "utf8").split(/\r?\n/).map(l => l.trim());
    expect(linhas).toContain(".env");
  });
});

describe("o app do celular pronto para a loja", () => {
  const app = JSON.parse(readFileSync(join(RAIZ, "mobile/app.json"), "utf8")).expo;
  const DNS_AO_CONTRARIO = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){2,}$/;
  test("tem identificador no iPhone e no Android, e número de versão nos dois", () => {
    expect(app.ios?.bundleIdentifier).toMatch(DNS_AO_CONTRARIO);
    expect(app.android?.package).toMatch(DNS_AO_CONTRARIO);
    expect(Number.isInteger(app.android?.versionCode) && app.android.versionCode >= 1).toBe(true);
    expect(app.ios?.buildNumber).toMatch(/^\d+(\.\d+)*$/);
    expect(app.version).toMatch(/^\d+\.\d+\.\d+$/);
  });
  test("o eas.json tem o perfil de produção", () => {
    const caminho = join(RAIZ, "mobile/eas.json");
    expect(existsSync(caminho)).toBe(true);
    const eas = JSON.parse(readFileSync(caminho, "utf8"));
    expect(typeof eas.build?.production).toBe("object");
    const endereco = new URL(eas.build.production.env?.EXPO_PUBLIC_ARENA ?? "http://falta");
    expect([endereco.protocol, /localhost|^127\.|^10\.|^192\.168\./.test(endereco.hostname)]).toEqual(["https:", false]);
  });
  test("o versoes.json do site fala da versão que está no app.json", () => {
    const publicado = JSON.parse(readFileSync(join(RAIZ, "app/public/versoes.json"), "utf8"));
    expect(publicado.atual).toBe(app.version);
    expect(publicado.minima).toMatch(/^\d+\.\d+\.\d+$/);
  });
  test("o código do app só lê do ambiente o que começa com EXPO_PUBLIC_", () => {
    for (const f of arquivos(join(RAIZ, "mobile/src"), /\.tsx?$/)) {
      const texto = readFileSync(f, "utf8");
      const nome = f.slice(RAIZ.length + 1);
      for (const m of texto.matchAll(/process\.env\.([A-Za-z_]+)|process\.env\[/g)) {
        expect([nome, m[0], /^EXPO_PUBLIC_\w+$/.test(m[1] ?? "")]).toEqual([nome, m[0], true]);
      }
    }
  });
});
