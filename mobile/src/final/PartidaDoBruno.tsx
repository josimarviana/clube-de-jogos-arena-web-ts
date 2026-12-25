// Aula 23, pronto: a partida do Bruno. Ela pergunta à Arena a cada segundo, haja o que houver.
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions } from "react-native";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import type { Partida } from "../../../contracts/api.ts";
import type { ClienteArena } from "../../../app/src/rede/cliente.ts";
import { TabuleiroNativo } from "../TabuleiroNativo";
import { cores } from "../tema.ts";

export function PartidaDoBruno({ cliente }: { cliente: ClienteArena }) {
  const [partida, setPartida] = useState<Partida | null>(null);
  const [erro, setErro] = useState("");
  const { width } = useWindowDimensions();

  useEffect(() => {
    const relogio = setInterval(() => { cliente.partida("treino").then(setPartida, () => {}); }, 1000);
    return () => clearInterval(relogio);
  }, [cliente]);

  if (!partida) return <Text style={estilos.texto}>Carregando...</Text>;
  return (
    <ScrollView style={estilos.fundo} contentContainerStyle={estilos.tela}>
      <TabuleiroNativo estado={partida.estado as EstadoDamas} largura={Math.min(width - 16, 480)}
        aoLance={lance => {
          setErro("");
          cliente.jogar("treino", { numero: partida.numero + 1, lance }).catch((e: Error) => setErro(e.message));
        }} />
      <Text style={estilos.vez}>{partida.estado.vez === 0 ? "Sua vez" : "Vez do adversário"}</Text>
      {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  fundo: { backgroundColor: cores.papel },
  tela: { flexGrow: 1, alignItems: "center", gap: 12, padding: 8 },
  vez: { color: cores.tinta, fontSize: 20, fontWeight: "bold" },
  texto: { flex: 1, padding: 24, textAlign: "center", color: cores.tinta, fontSize: 16, backgroundColor: cores.papel },
  erro: { color: cores.erro, fontSize: 16 },
});
