// Aula 19, pronto: a sua ListaDePartidas com uma Arena de mentira, para ver cada caso no celular.
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { ResumoDaPartida } from "../../contracts/api.ts";
import type { Jogo } from "../../contracts/arena.ts";
import { ListaDePartidas } from "./ListaDePartidas";

const mesa = (id: number, jogo: Jogo, ...apelidos: string[]): ResumoDaPartida => ({
  id: "treino-" + id, jogo,
  assentos: apelidos.map((apelido, numero) => ({ numero, apelido })),
  situacao: { terminou: false, vencedores: [] },
});
const mesas = [
  mesa(1, "damas", "carla", "visitante3"),
  mesa(2, "xadrez", "ana", "visitante1"),
  mesa(3, "baralho", "bruno", "visitante2", "dani", "visitante4"),
];
const muitas = Array.from({ length: 500 }, (_, i) => mesa(i, "damas", "jogador" + i, "visitante" + i));
const demora = <T,>(valor: () => T): Promise<T> =>
  new Promise((certo, errado) => setTimeout(() => { try { certo(valor()); } catch (e) { errado(e); } }, 800));

// Uma função por caso, fora do componente: a cada desenho, a mesma função (aula 16).
const casos = {
  "três mesas": () => demora(() => mesas),
  "nenhuma": () => demora(() => []),
  "sem sinal": () => demora((): ResumoDaPartida[] => { throw new TypeError("Network request failed"); }),
  "500 mesas": () => demora(() => muitas),
};
type Caso = keyof typeof casos;

export function Treino() {
  const [caso, setCaso] = useState<Caso>("três mesas");
  const [aberta, setAberta] = useState("");
  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.tela}>
        <Text style={estilos.titulo}>Partidas</Text>
        <View style={estilos.casos}>
          {(Object.keys(casos) as Caso[]).map(c => (
            <Pressable key={c} accessibilityRole="button" accessibilityState={{ selected: c === caso }}
              onPress={() => { setCaso(c); setAberta(""); }} style={[estilos.caso, c === caso && estilos.escolhido]}>
              <Text>{c}</Text>
            </Pressable>
          ))}
        </View>
        <ListaDePartidas key={caso} carregar={casos[caso]} aoAbrir={setAberta} />
        <Text style={estilos.rodape}>{aberta ? "Você tocou em " + aberta : "Toque numa partida"}</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: "#ffffff" },
  titulo: { fontSize: 28, fontWeight: "bold", padding: 16 },
  casos: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  caso: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12, borderWidth: 1, borderColor: "#6b66c9", borderRadius: 22 },
  escolhido: { backgroundColor: "#dedcf7" },
  rodape: { padding: 16, textAlign: "center" },
});
