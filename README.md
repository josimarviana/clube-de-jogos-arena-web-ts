# Clube de Jogos: a Arena na tela (TypeScript, React e Expo)

Repositório do livro **Web e Mobile com TypeScript: a Arena na tela**, da série Clube de Jogos do Córrego Rico, de Josimar Viana Silva. O livro e as aulas estão em <https://cursos.corregorico.com.br>.

A Arena do Córrego Rico já existe no servidor (livro 4). Aqui você escreve a parte que o clube vê: a página do clube, o cliente web em React e o app de celular em Expo. Você recebe o contrato, os esqueletos e os testes de cada aula, e escreve o resto aula a aula.

## O que tem aqui

| Pasta | O que é |
|---|---|
| `contracts/` | o contrato da Arena: `arena.ts` (lances e estados), `api.ts` (os corpos da API), `openapi.yaml`, `arena.schema.json` e `exemplos/`. É uma cópia do contrato da Arena (livro 4), na versão que está em `origem.json`. Não mude estes arquivos. |
| `pagina/` | a página do clube em HTML e CSS (aulas 1 a 3) |
| `app/src/` | o cliente web: placar, contrato, listas, tabuleiro, regras offline, cartas, rede, estado, componentes, a página da partida (aulas 4 a 18), a entrada do site (aula 27) e o torneio (aula 28) |
| `app/clube.css` | pronto: as cores e o layout do clube, em todas as telas do site (as mesmas cores de `mobile/src/tema.ts`) |
| `app/testes/` | os testes que você mesmo escreve na aula 7 |
| `mobile/` | o app Expo (aulas 19 a 28), com o seu próprio `package.json`: tabuleiro, marcador de truco, guarda no aparelho, partida ao vivo, avisos, acessibilidade, publicação e torneio |
| `mobile/testes/` | os testes que você mesmo escreve na aula 26 |
| `tests/aulaNN/` | os testes de cada aula; `tests/apoio/` e `tests/fixtures/` têm o que eles usam |

Os arquivos de `tests/fixtures/` foram gerados com os juízes da Arena: as posições de damas da aula 9 e a partida da aula 18 (juiz de damas), as mãos vistas de cada assento do extra da aula 10 e as partidas de truco do marcador da aula 21 (juiz de baralho). As suas respostas têm de bater com as deles.

## Como rodar os testes

Você precisa do Node 22.18 ou mais novo.

```bash
npm ci                                    # uma vez
npm run teste:node                        # aulas 1 a 7 (node:test)
npm run teste:vitest                      # aulas 8 a 18, 27 e 28 (Vitest)
npm run tipos                             # o TypeScript no modo estrito
node tests/confere-aulas.mjs              # o quadro de todas as aulas
node tests/confere-aulas.mjs 09           # só uma aula
```

Para o app de celular (aulas 19 a 28; as aulas 27 e 28 também têm testes no Vitest):

```bash
cd mobile
npm ci
npm run teste                             # os testes do curso
npx jest --testMatch '<rootDir>/testes/**/*.test.{ts,tsx}' --coverage   # os seus (aula 26)
npx expo start                            # o app no celular, com o Expo Go
```

As aulas 2 e 3 abrem a página num Chromium de verdade (Playwright). Sem o navegador instalado, esses testes são pulados e o quadro avisa. Para instalar: `npx playwright install chromium`.

## Ver o que você construiu

Os testes dizem se a aula passou. Para ver o resultado com os próprios olhos:

| Aulas | Como ver |
|---|---|
| 1 a 3 | abra `pagina/index.html` no navegador |
| 8 | `npm run dev` e abra <http://localhost:5173/tabuleiro.html>: o tabuleiro que você escreveu, jogável com o mouse e com o teclado (sem as regras, que entram na aula 9) |
| 10 | `npm run dev` e abra <http://localhost:5173/cartas.html>: a mão de truco do assento 2, com arrastar e soltar e com o teclado |
| 11 | `npm run dev` e abra <http://localhost:5173/espera.html>: o `while` que congela a página e o `await` que não congela, com uma Arena de mentira |
| 12 | `npm run dev` e abra <http://localhost:5173/entrar.html>: entrar, ver as partidas e os erros da Arena virando avisos, com uma Arena de mentira dentro da página |
| 13 | `npm run dev` e abra <http://localhost:5173/ao-vivo.html>: a mesma partida na tela do Bruno e na sua, com a conexão que cai e a Arena que sai do ar, tudo de mentira dentro da página |
| 14 | `npm run dev` e abra <http://localhost:5173/chat.html>: a partida e o chat na tela do Bruno e na sua, com a desistência que uma parte vê e a outra não |
| 15 | `npm run dev` e abra <http://localhost:5173/sala.html>: a sala de espera na tela do Bruno e na sua, com o recado que muda de dono quando alguém entra |
| 16 | `npm run dev` e abra <http://localhost:5173/ranking.html>: o ranking que pisca a cada segundo, na tela do Bruno, e o seu, com a Arena que demora e que sai do ar |
| 17 | `npm run dev` e abra <http://localhost:5173/bruno.html>, o site do Bruno, e <http://localhost:5173>, o seu, com um endereço para cada tela e uma Arena de mentira |
| 18 | `npm run dev` e abra <http://localhost:5173/partida.html>, a partida do Bruno, e <http://localhost:5173/partidas/treino>, a sua, contra uma Carla de mentira |
| 27 | com a Arena do livro 4 no ar na porta 8080: copie `.env.exemplo` para `.env`, rode `npm run build` e `npm run previa` e abra <http://localhost:4173>: o pacote que vai para o servidor, ligado à Arena. O `npm run dev` faz o mesmo em <http://localhost:5173>, sem gerar o pacote |
| 27, no servidor | `publicar/nginx.conf` é a configuração do servidor que entrega o site e repassa `/api` e `/ws` à Arena |
| 19 | `cd mobile && npx expo start`, e abra no celular com o Expo Go: a sua lista de partidas, com quatro situações para escolher (`src/Treino.tsx`). A lista do Bruno, que o celular recusa, está em `src/ListaDoBruno.tsx` |
| 20 em diante | o mesmo comando, depois de trocar, no `mobile/index.ts`, o `Treino` pelo `AppDeVerdade` |
| 21 | o mesmo comando: o marcador de truco abre por um botão embaixo da lista. O marcador do Bruno, que soma o que o dedo manda, está em `src/truco/MarcadorDoBruno.tsx` |
| 22 | o mesmo comando: marque uns pontos, feche o app e abra o marcador de novo. O do Bruno, que volta sempre 0 a 0, está em `src/guarda/MarcadorDoBrunoGuardado.tsx` |
| 23 | troque, no `mobile/index.ts`, o que abre por `TreinoDaFinal`, de `./src/final/TreinoDaFinal`: a final contra uma Carla de mentira, na tela do Bruno e na sua, com um contador de pedidos e um botão que tira o sinal. Para jogar na Arena do livro 4, use o `AppDeVerdade` e diga onde ela está: `EXPO_PUBLIC_ARENA=http://192.168.0.10:8080/api/v1 npx expo start`, com o IP do computador |
| 24 | troque, no `mobile/index.ts`, o que abre por `TreinoDosAvisos`, de `./src/avisos/TreinoDosAvisos`: a bandeja de avisos com três partidas em trinta segundos, do jeito do Bruno e do seu. O aviso de verdade, no alto do celular, sai no `AppDeVerdade` |
| 26 | troque, no `mobile/index.ts`, o que abre por `TreinoDosTamanhos`, de `./src/tamanhos/TreinoDosTamanhos`: o mesmo tabuleiro em cada largura de tela, do jeito do Bruno e do seu. Toque no `-` e olhe o do Bruno. Os seus testes rodam com o comando de cima |

## O que os testes esperam do seu código

- Cada arquivo de `app/src/` e `mobile/src/` diz no comentário o que a aula pede: os nomes, os atributos (`data-casa`, `data-carta`...) e as mensagens.
- As casas das damas seguem a numeração do livro 1: casa = linha × 4 + (coluna ÷ 2, sem resto) + 1, com a linha 0 do lado das pretas.
- O token da Arena fica só na memória (aula 12): nada de `localStorage`.
- Na aula 12, o `jogar` manda o número do lance **novo** (o primeiro é 1, e o próximo é `partida.numero + 1`) e recebe o evento que a Arena registrou. O `eu` pede `/jogadores/{apelido}`, com o apelido de quem entrou.
- Na aula 13, o ao vivo abre `ws://<servidor>/ws/partidas/{id}` e a reconexão pede `?depois=N`, com o número do último evento recebido. A página que já buscou a partida passa o `ultimoEvento` dela em `opcoes.depois`.
- Na aula 14, a loja começa do `ultimoEvento` da partida inicial: os eventos até ele já estão contados.
- Na aula 15, o cartão mostra o `children` no pé, e a `SalaDeEspera` chama `aoConvidar(apelido, recado)`; o recado que está sendo escrito continua com a mesma pessoa quando alguém entra ou sai.
- Na aula 16, o `Ranking` pede de novo quando o `jogo` muda ou quando passam `aCada` milissegundos da última resposta; uma função `carregar` nova, com o mesmo jogo, não é motivo.
- Na aula 17, o `Clube` usa o seu cartão (aula 15) e o seu painel do ranking (aula 16), e o `Cadastro` confere o apelido no formato do contrato (`[a-z0-9_]{3,20}`). O roteador fica fora do `Clube`: `BrowserRouter` na página, `MemoryRouter` nos testes.
- Na aula 18, a `PaginaDaPartida` usa os seus arquivos das aulas 8, 9, 11 e 12, e a rota `/partidas/:id` só existe quando o `Clube` recebe a prop `partidas`. Os testes de `tests/aula18/navegador.test.ts` abrem o site no Chromium do Playwright ou no Chrome da máquina; sem nenhum dos dois, são pulados.
- Na aula 19, a `ListaDePartidas` só usa peças do React Native (`View`, `Text`, `Pressable`, `FlatList`): nada de `div`, `ul` ou `button`. O `mobile/metro.config.js`, que já vem pronto, deixa o app importar de `contracts/` e de `app/src/`.
- Na aula 22, o celular guarda os passos do marcador com o AsyncStorage (`@react-native-async-storage/async-storage`), embrulhado no seu `emOrdem`; os testes usam uma guarda na memória com a mesma forma, que às vezes demora ou falha. A tela só grava depois de ler. O lance tocado sem rede espera na `FilaDeEnvio`, e o `entregarLance` confere em `GET /partidas/{id}/lances` se um 409 é o mesmo lance.
- Na aula 23, o app usa o `ClienteArena` e o `acompanhar` do site, que ganham `lances`, `esperaMaximaMs`, `sortear` e `aoLigar`. O `conectar` fecha a conexão em segundo plano e, na volta, pede só o que perdeu. O `usePartidaAoVivo` pede a partida só quando há novidade. O lance passa pelo `Correio`, com uma fila por apelido.
- Na aula 24, só o `avisos/celular.ts` importa o `expo-notifications`, e os testes trocam esse pacote por um falso. O `Avisador` decide se um evento vira aviso, a `Vigia` ouve até cinco partidas suas, e o `ConviteDeAviso` pede a permissão depois que você joga e passa a vez. Com o app no bolso a conexão está fechada, e o aviso local não sai: isso pede o push, que parte do servidor.
- Na aula 25, você escreve `mobile/src/acessivel/` e muda o tabuleiro, a tela da partida, o marcador e a entrada. O `accessibilityLiveRegion` só funciona no Android; no iPhone, o app pede a fala ao `AccessibilityInfo`. Os testes medem o contraste das cores que você escolher. Eles não ouvem: experimente com o TalkBack ou o VoiceOver num aparelho, com o `TreinoDaFinal`.
- Na aula 26, você escreve os testes, em `mobile/testes/`. O conferidor roda os seus com o seu app, mede a cobertura e depois roda os mesmos testes em nove versões quebradas do app (`mobile/tests/aula26/quebrados/`): em cada uma, algum teste seu tem de falhar.
- Na aula 27, o endereço da Arena vem do build: `VITE_ARENA` no site e `EXPO_PUBLIC_ARENA` no celular. Copie `.env.exemplo` para `.env`, na raiz; o `.env` não vai para o Git. O teste gera o pacote de verdade e procura nele o que não podia ter ido. Quem publica muda junto a versão do `mobile/app.json` e a do `app/public/versoes.json`.

## A CI

A cada push, o GitHub instala tudo, confere os tipos e roda os testes de todas as aulas. Ela só fica vermelha se algo não compilar, ou se falhar uma aula que você marcou em `aulas-feitas.txt`.

## Licença

O código é MIT (veja `LICENSE`). Textos e imagens são CC BY 4.0, salvo o que estiver em `CREDITOS.md`.
