// Aula 26, pronto: o mesmo tabuleiro em qualquer largura que caiba no seu celular, do jeito do Bruno e do seu.
// Para ver, use-o no index.ts no lugar do AppDeVerdade. Toque no + e no -, e olhe o tabuleiro do Bruno.
import { useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import { TabuleiroNativo } from "../TabuleiroNativo";
import { cores } from "../tema.ts";
import { TabuleiroDoBruno } from "./TabuleiroDoBruno.tsx";

const COMECO: EstadoDamas = { jogo: "damas", vez: 0,
  tabuleiro: [".p.p.p.p", "p.p.p.p.", ".p.p.p.p", "........", "........", "b.b.b.b.", ".b.b.b.b", "b.b.b.b."] };

export function TreinoDosTamanhos() {
  const { width } = useWindowDimensions();
  const cabe = Math.floor(width) - 16;                     // o que a tela da partida dá ao tabuleiro
  const [escolhida, setEscolhida] = useState(cabe);
  const [tela, setTela] = useState<"Do Bruno" | "Da turma">("Do Bruno");
  const largura = Math.min(escolhida, cabe);
  const Tabuleiro = tela === "Do Bruno" ? TabuleiroDoBruno : TabuleiroNativo;
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={estilos.tela}>
        <Text accessibilityRole="header" style={estilos.titulo}>O tabuleiro em cada tela</Text>
        <View style={estilos.linha}>
          {(["Do Bruno", "Da turma"] as const).map(t => (
            <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: t === tela }}
              onPress={() => setTela(t)} style={[estilos.aba, t === tela && estilos.escolhida]}>
              <Text style={estilos.nome}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <View style={estilos.linha}>
          <Passo texto="-" rotulo="Um ponto a menos" aoTocar={() => setEscolhida(Math.max(240, largura - 1))} />
          <Text testID="largura" style={estilos.medida}>{`Tela de ${largura + 16} pontos`}</Text>
          <Passo texto="+" rotulo="Um ponto a mais" aoTocar={() => setEscolhida(Math.min(cabe, largura + 1))} />
        </View>
        <ScrollView style={estilos.papel} contentContainerStyle={estilos.centro}>
          <Tabuleiro estado={COMECO} largura={largura} aoLance={() => {}} />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Passo({ texto, rotulo, aoTocar }: { texto: string; rotulo: string; aoTocar: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={rotulo} onPress={aoTocar} style={estilos.passo}>
      <Text style={estilos.nome}>{texto}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.noite },
  titulo: { color: cores.cartao, fontSize: 24, fontWeight: "bold", paddingHorizontal: 16, paddingVertical: 12 },
  linha: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  aba: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderBottomWidth: 3, borderBottomColor: cores.noite },
  escolhida: { borderBottomColor: cores.ouro },
  nome: { color: cores.cartao, fontSize: 18, fontWeight: "bold" },
  medida: { color: cores.cartao, fontSize: 18, minWidth: 190, textAlign: "center", fontVariant: ["tabular-nums"] },
  passo: { minHeight: 48, minWidth: 56, margin: 6, borderRadius: 4, alignItems: "center", justifyContent: "center", backgroundColor: cores.anil },
  papel: { backgroundColor: cores.papel },
  centro: { alignItems: "center", paddingVertical: 12 },
});
