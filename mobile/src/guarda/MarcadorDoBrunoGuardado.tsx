// Aula 22, pronto: o Bruno guarda o placar, e ele volta sempre 0 a 0. Quem escreveu por cima?
// Para ver no celular, use-o no index.ts no lugar do AppDeVerdade: marque uns pontos, feche o app e abra de novo.
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { cores } from "../tema.ts";

const CHAVE = "bruno:placar";

export function MarcadorDoBrunoGuardado() {
  const [placar, setPlacar] = useState([0, 0]);

  useEffect(() => { void AsyncStorage.setItem(CHAVE, JSON.stringify(placar)); }, [placar]);
  useEffect(() => { void AsyncStorage.getItem(CHAVE).then(texto => { if (texto) setPlacar(JSON.parse(texto)); }); }, []);

  const somar = (dupla: number) => setPlacar(p => p.map((n, i) => (i === dupla ? n + 1 : n)));
  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.tela}>
        <Text accessibilityRole="header" style={estilos.titulo}>Marcador de truco</Text>
        <View style={estilos.placar}>
          {["Nós", "Eles"].map((nome, dupla) => (
            <View key={nome} style={estilos.lado}>
              <Text style={estilos.nome}>{nome}</Text>
              <Text style={estilos.pontos}>{placar[dupla]}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`${nome}: mais 1`} onPress={() => somar(dupla)} style={estilos.botao}>
                <Text style={estilos.texto}>+1</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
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
