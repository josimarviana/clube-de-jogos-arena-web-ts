// Aula 24, pronto: a bandeja de avisos do celular, com os avisos do Bruno e com os seus. Trinta segundos, três partidas.
// Para ver, use-o no index.ts no lugar do AppDeVerdade. O Avisador e a Vigia são os seus.
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { cores } from "../tema.ts";
import { arenaDosAvisos, SEGUNDOS } from "./arenaDosAvisos.ts";
import { Avisador, type Aviso } from "./avisador.ts";
import { avisarComoOBruno } from "./avisosDoBruno.ts";
import { Vigia } from "./vigia.ts";

const TELAS = ["Do Bruno", "Da turma"] as const;
type Tela = (typeof TELAS)[number];

export function TreinoDosAvisos() {
  const [tela, setTela] = useState<Tela>("Do Bruno");
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={estilos.tela}>
        <Text accessibilityRole="header" style={estilos.titulo}>Os avisos da Ana</Text>
        <View style={estilos.abas}>
          {TELAS.map(t => (
            <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: t === tela }}
              onPress={() => setTela(t)} style={[estilos.aba, t === tela && estilos.escolhida]}>
              <Text style={estilos.nome}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <Bandeja key={tela} tela={tela} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Bandeja({ tela }: { tela: Tela }) {
  const [bandeja, setBandeja] = useState<Aviso[]>([]);     // o que está na bandeja agora, o mais novo em cima
  const [tocou, setTocou] = useState(0);
  const [segundo, setSegundo] = useState(0);

  useEffect(() => {
    const arena = arenaDosAvisos(setSegundo);
    let parar = () => {};
    if (tela === "Do Bruno") {
      parar = avisarComoOBruno(arena.partidas(), arena.acompanhar, a => {
        setTocou(n => n + 1);
        setBandeja(b => [a, ...b]);
      });
    } else {
      void Avisador.abrir({
        notificar: a => { setTocou(n => n + 1); setBandeja(b => [a, ...b.filter(x => x.partida !== a.partida)]); },
        retirar: partida => setBandeja(b => b.filter(x => x.partida !== partida)),
      }).then(avisador => {
        const vigia = new Vigia({ apelido: "ana", avisador, buscar: arena.buscar, acompanhar: arena.acompanhar });
        vigia.conferir(arena.lista());
        parar = () => vigia.parar();
      });
    }
    return () => { parar(); arena.parar(); };
  }, [tela]);

  return (
    <>
      <View style={estilos.contas}>
        <Text style={estilos.conta}>{`${segundo} de ${SEGUNDOS} s`}</Text>
        <Text style={estilos.conta}>{`O celular tocou ${tocou} ${tocou === 1 ? "vez" : "vezes"}`}</Text>
      </View>
      <ScrollView style={estilos.bandeja} contentContainerStyle={estilos.avisos}>
        {bandeja.length === 0 && <Text style={estilos.vazia}>Nenhum aviso.</Text>}
        {bandeja.map(a => (
          <View key={a.id} style={estilos.aviso}>
            <Text style={estilos.nomeDoAviso}>{a.titulo}</Text>
            <Text style={estilos.corpo}>{a.corpo}</Text>
          </View>
        ))}
      </ScrollView>
    </>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.noite },
  titulo: { color: cores.cartao, fontSize: 24, fontWeight: "bold", paddingHorizontal: 20, paddingVertical: 12 },
  abas: { flexDirection: "row" },
  aba: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderBottomWidth: 3, borderBottomColor: cores.noite },
  escolhida: { borderBottomColor: cores.ouro },
  nome: { color: cores.cartao, fontSize: 16 },
  contas: { flexDirection: "row", justifyContent: "space-between", padding: 14, backgroundColor: cores.anil },
  conta: { color: cores.cartao, fontSize: 14 },
  bandeja: { flex: 1, backgroundColor: cores.papel },
  avisos: { padding: 12, gap: 8 },
  vazia: { padding: 24, textAlign: "center", color: cores.tinta, fontSize: 16 },
  aviso: { padding: 12, backgroundColor: cores.cartao, borderLeftWidth: 4, borderLeftColor: cores.anil },
  nomeDoAviso: { color: cores.tinta, fontSize: 16, fontWeight: "bold" },
  corpo: { color: cores.tinta, fontSize: 15 },
});
