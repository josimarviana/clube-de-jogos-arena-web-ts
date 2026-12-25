// Aula 20, pronto: o app do Bruno. A tela aberta mora num useState, e a casa tem o tamanho da casa do site.
// Para ver no celular, use-o no index.ts no lugar do AppDeVerdade. Abra uma partida e aperte o Voltar do aparelho.
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { EstadoDamas } from "../../contracts/arena.ts";
import type { Partida } from "../../contracts/api.ts";
import { arenaDeTreino } from "./arenaDeTreino.ts";
import { ListaDePartidas } from "./ListaDePartidas";
import { cores } from "./tema.ts";

export function AppDoBruno() {
  const [partida, setPartida] = useState<Partida | null>(null);
  const abrir = async (id: string) => setPartida(await arenaDeTreino.partida(id));
  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.tela}>
        <Text style={estilos.titulo}>{partida ? "Partida" : "Partidas"}</Text>
        {partida
          ? <Mesa estado={partida.estado as EstadoDamas} voltar={() => setPartida(null)} />
          : <ListaDePartidas carregar={arenaDeTreino.partidas} aoAbrir={id => void abrir(id)} />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Mesa({ estado, voltar }: { estado: EstadoDamas; voltar: () => void }) {
  return (
    <View style={estilos.mesa}>
      {estado.tabuleiro.map((linha, l) => (
        <View key={l} style={estilos.linha}>
          {[...linha].map((peca, c) => (
            <View key={c} style={[estilos.casa, (l + c) % 2 === 1 && estilos.escura]}>
              {peca !== "." && <View style={[estilos.peca, peca.toLowerCase() === "p" && estilos.preta]} />}
            </View>
          ))}
        </View>
      ))}
      <Pressable accessibilityRole="button" onPress={voltar} style={estilos.voltar}><Text style={estilos.texto}>Voltar</Text></Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.noite },
  titulo: { color: cores.cartao, fontSize: 20, fontWeight: "bold", padding: 16 },
  mesa: { flex: 1, backgroundColor: cores.papel },
  linha: { flexDirection: "row" },
  casa: { width: 60, height: 60, alignItems: "center", justifyContent: "center", backgroundColor: cores.lilas },   // 8 x 60 = 480
  escura: { backgroundColor: cores.casa },
  peca: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: cores.noite, backgroundColor: cores.cartao },
  preta: { backgroundColor: cores.noite },
  voltar: { minHeight: 48, justifyContent: "center", alignSelf: "center", marginTop: 16, paddingHorizontal: 24, borderRadius: 4, backgroundColor: cores.anil },
  texto: { color: cores.cartao, fontSize: 16, fontWeight: "bold" },
});
