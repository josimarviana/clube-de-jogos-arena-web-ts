// Aula 19, pronto: a sua ListaDePartidas com uma Arena de mentira, para ver cada caso no celular.
import { useState } from "react";
import { Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { ResumoDaPartida } from "../../contracts/api.ts";
import type { Jogo } from "../../contracts/arena.ts";
import { ListaDePartidas } from "./ListaDePartidas";
import { cores } from "./tema.ts";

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
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={estilos.tela}>
        <View style={estilos.alto}>
          <Text style={estilos.clube}>CLUBE DE JOGOS DO CÓRREGO RICO</Text>
          <Text accessibilityRole="header" style={estilos.titulo}>Partidas</Text>
        </View>
        <View style={estilos.casos}>
          {(Object.keys(casos) as Caso[]).map(c => (
            <Pressable key={c} accessibilityRole="button" accessibilityState={{ selected: c === caso }}
              onPress={() => { setCaso(c); setAberta(""); }} style={[estilos.caso, c === caso && estilos.escolhido]}>
              <Text style={[estilos.nome, c === caso && estilos.nomeEscolhido]}>{c}</Text>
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
  tela: { flex: 1, backgroundColor: cores.noite },
  alto: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18 },
  clube: { color: cores.ouro, fontSize: 12, fontWeight: "bold", letterSpacing: 1.5 },
  titulo: { color: cores.cartao, fontSize: 30, fontWeight: "bold", marginTop: 4 },
  casos: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 16, backgroundColor: cores.papel },
  caso: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14, borderWidth: 1, borderColor: cores.anil, borderRadius: 22 },
  escolhido: { backgroundColor: cores.anil },
  nome: { color: cores.anil },
  nomeEscolhido: { color: cores.cartao, fontWeight: "bold" },
  rodape: { padding: 16, textAlign: "center", color: cores.cartao },
});
