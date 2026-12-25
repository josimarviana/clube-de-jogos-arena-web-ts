// Aula 21, pronto: o marcador do Bruno. Ele guarda dois números e soma o que o dedo manda.
// Para ver no celular, use-o no index.ts no lugar do AppDeVerdade. Toque rápido duas vezes no +3 e tente explicar o placar.
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { cores } from "../tema.ts";

export function MarcadorDoBruno() {
  const [nos, setNos] = useState(0);
  const [eles, setEles] = useState(0);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.tela}>
        <Text accessibilityRole="header" style={estilos.titulo}>Marcador de truco</Text>
        <View style={estilos.placar}>
          <Lado nome="Nós" pontos={nos} mudar={n => setNos(p => p + n)} />
          <Lado nome="Eles" pontos={eles} mudar={n => setEles(p => p + n)} />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Lado({ nome, pontos, mudar }: { nome: string; pontos: number; mudar: (n: number) => void }) {
  return (
    <View style={estilos.lado}>
      <Text style={estilos.nome}>{nome}</Text>
      <Text style={estilos.pontos}>{pontos}</Text>
      {[1, 3, 6, 9, 12, -1].map(n => (
        <Pressable key={n} accessibilityRole="button" onPress={() => mudar(n)} style={estilos.botao}>
          <Text style={estilos.texto}>{n > 0 ? "+" + n : n}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.noite },
  titulo: { color: cores.cartao, fontSize: 20, fontWeight: "bold", padding: 16 },
  placar: { flex: 1, flexDirection: "row", gap: 16, padding: 16, backgroundColor: cores.papel },
  lado: { flex: 1, gap: 8 },
  nome: { color: cores.tinta, fontSize: 18, textAlign: "center" },
  pontos: { color: cores.anil, fontSize: 72, fontWeight: "bold", textAlign: "center" },
  botao: { minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 4, backgroundColor: cores.anil },
  texto: { color: cores.cartao, fontSize: 18, fontWeight: "bold" },
});
