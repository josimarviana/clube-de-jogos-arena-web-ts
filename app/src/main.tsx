// A entrada do app web. Rode com: npm run dev
import { createRoot } from "react-dom/client";

function App() {
  return <main><h1>Arena do Córrego Rico</h1><p>Siga as aulas para montar a tela.</p></main>;
}

createRoot(document.getElementById("raiz")!).render(<App />);
