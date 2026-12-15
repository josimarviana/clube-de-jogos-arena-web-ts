// Os testes das aulas 8 a 18 e da parte web das aulas 27 e 28 rodam no Vitest, num DOM de teste (jsdom).
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    include: ["tests/aula0[89]/**/*.test.{ts,tsx}", "tests/aula1[0-8]/**/*.test.{ts,tsx}", "tests/aula2[0-9]/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    globals: true,
    setupFiles: ["tests/apoio/vitest-preparo.ts"],
  },
});
