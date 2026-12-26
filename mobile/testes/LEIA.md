# Os seus testes (aula 26)

Escreva aqui os seus próprios testes, em arquivos `*.test.tsx` ou `*.test.ts`. O `celular.ts` já vem
pronto: ele troca o tamanho da tela de mentira.

O teste da aula 26 roda o Jest nesta pasta e confere três coisas:

1. todos os seus testes passam no seu app;
2. a cobertura de `src/TelaDaPartida.tsx` e de `src/truco/marcador.ts` chega a 80% das linhas e dos caminhos;
3. nas nove versões quebradas do app, em `tests/aula26/quebrados/`, algum teste seu falha.

Os seus testes importam o app por `../src/TabuleiroNativo.tsx`, `../src/App.tsx` e assim por diante.
É esse caminho que o conferidor troca pela versão quebrada.

Para rodar só os seus:

    npx jest --testMatch '<rootDir>/testes/**/*.test.{ts,tsx}' --coverage

Para rodar o conferidor, que leva perto de meio minuto:

    npx jest tests/aula26
