// Aula 7: os SEUS testes (app/testes) e a cobertura deles sobre o código das aulas 4 a 6.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["app/testes/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["app/src/placar.ts", "app/src/contrato.ts", "app/src/listas.ts"],
      reporter: ["text", "json-summary"],
      reportsDirectory: "cobertura",
    },
  },
});
