# Clube de Jogos: a Arena na tela (TypeScript, React e Expo)

Repositório do livro **Web e Mobile com TypeScript: a Arena na tela**, da série Clube de Jogos do Córrego Rico, de Josimar Viana Silva. O livro e as aulas estão em <https://aulas.appdahora.com.br>.

A Arena do Córrego Rico já existe no servidor (livro 4). Aqui você escreve a parte que o clube vê: a página do clube, o cliente web em React e o app de celular em Expo. Você recebe o contrato, os esqueletos e os testes de cada aula, e escreve o resto aula a aula.

## O que tem aqui

| Pasta | O que é |
|---|---|
| `contracts/` | o contrato da Arena: `arena.ts` (lances e estados), `api.ts` (os corpos da API), `openapi.yaml`, `arena.schema.json` e `exemplos/`. Não mude estes arquivos. |
| `pagina/` | a página do clube em HTML e CSS (aulas 1 a 3) |
| `app/src/` | o cliente web: placar, contrato, listas, tabuleiro, regras offline, cartas, rede, estado, componentes e a página da partida (aulas 4 a 18) |
| `app/testes/` | os testes que você mesmo escreve na aula 7 |
| `mobile/` | o app Expo (aulas 19 e 20), com o seu próprio `package.json` |
| `tests/aulaNN/` | os testes de cada aula; `tests/apoio/` e `tests/fixtures/` têm o que eles usam |

Os arquivos de `tests/fixtures/` (as posições de damas da aula 9 e a partida da aula 18) foram gerados com o juiz de damas da Arena. Os seus lances legais têm de bater com os dele.

## Como rodar os testes

Você precisa do Node 22.18 ou mais novo.

```bash
npm ci                                    # uma vez
npm run teste:node                        # aulas 1 a 7 (node:test)
npm run teste:vitest                      # aulas 8 a 18 (Vitest)
npm run tipos                             # o TypeScript no modo estrito
node tests/confere-aulas.mjs              # o quadro de todas as aulas
node tests/confere-aulas.mjs 09           # só uma aula
```

Para as aulas 19 e 20:

```bash
cd mobile
npm ci
npm run teste
npx expo start                            # o app no celular, com o Expo Go
```

As aulas 2 e 3 abrem a página num Chromium de verdade (Playwright). Sem o navegador instalado, esses testes são pulados e o quadro avisa. Para instalar: `npx playwright install chromium`.

## O que os testes esperam do seu código

- Cada arquivo de `app/src/` e `mobile/src/` diz no comentário o que a aula pede: os nomes, os atributos (`data-casa`, `data-carta`...) e as mensagens.
- As casas das damas seguem a numeração do livro 1: casa = linha × 4 + (coluna ÷ 2, sem resto) + 1, com a linha 0 do lado das pretas.
- O token da Arena fica só na memória (aula 12): nada de `localStorage`.
- Na aula 13, a reconexão pede `?depois=N`, com o número do último evento recebido.

## A CI

A cada push, o GitHub instala tudo, confere os tipos e roda os testes de todas as aulas. Ela só fica vermelha se algo não compilar, ou se falhar uma aula que você marcou em `aulas-feitas.txt`.

## Licença

O código é MIT (veja `LICENSE`). Textos e imagens são CC BY 4.0, salvo o que estiver em `CREDITOS.md`.
