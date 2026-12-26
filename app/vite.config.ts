// Pronto (aula 27): o Vite do site. Na sua máquina, ele entrega à Arena o que começa com /api e /ws,
// como o servidor de verdade faz (publicar/nginx.conf). Assim o site e a Arena têm o mesmo endereço.
import { defineConfig } from "vite";

const ARENA = "http://localhost:8080";      // só o Vite usa; não entra no pacote
const repassar = { "/api": ARENA, "/ws": { target: ARENA, ws: true } };

export default defineConfig({
  envDir: "..",                             // o .env fica na raiz do repositório
  server: { proxy: repassar },              // npm run dev
  preview: { proxy: repassar },             // npm run previa
});
