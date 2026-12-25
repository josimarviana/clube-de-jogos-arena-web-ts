// Aula 23, pronto: a final contra uma Carla de mentira, na tela do Bruno e na sua, com um botão que tira o sinal.
// Para ver no celular, use-o no index.ts no lugar do AppDeVerdade. O conectar, o Correio e a TelaDaPartida são os seus.
import { useEffect, useState } from "react";
import { Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { ClienteDoApp } from "../App.tsx";
import { clienteDoApp } from "../clienteDoApp.ts";
import { conectar } from "../conexao.ts";
import { Correio } from "../guarda/correio.ts";
import { guardaNaMemoria } from "../guarda/guarda.ts";
import { TelaDaPartida } from "../TelaDaPartida.tsx";
import { cores } from "../tema.ts";
import { arenaNoBolso, type Contas } from "./arenaNoBolso.ts";
import { PartidaDoBruno } from "./PartidaDoBruno.tsx";

const BASE = "https://arena.treino/api/v1";

export function TreinoDaFinal() {
  const [tela, setTela] = useState<"Do Bruno" | "Da turma">("Do Bruno");
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={estilos.tela}>
        <Text accessibilityRole="header" style={estilos.titulo}>A final: Ana x Carla</Text>
        <View style={estilos.abas}>
          {(["Do Bruno", "Da turma"] as const).map(t => (
            <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: t === tela }}
              onPress={() => setTela(t)} style={[estilos.aba, t === tela && estilos.escolhida]}>
              <Text style={estilos.nome}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <Mesa key={tela} tela={tela} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Mesa({ tela }: { tela: "Do Bruno" | "Da turma" }) {
  const [arena] = useState(() => arenaNoBolso());
  const [conexao] = useState(() => conectar(BASE, arena.opcoes));
  const [contas, setContas] = useState<Contas | null>(null);
  const [cliente, setCliente] = useState<ClienteDoApp | null>(null);

  useEffect(() => arena.ouvir(setContas), [arena]);
  useEffect(() => {
    let desligar = () => {};
    void Correio.abrir(guardaNaMemoria(), "ana", conexao.cliente).then(correio => {
      desligar = correio.ligar();
      setCliente(clienteDoApp(conexao, correio));
    });
    return () => desligar();
  }, [conexao]);

  return (
    <>
      <View style={estilos.contas}>
        <Text style={estilos.conta}>{`Pedidos: ${contas?.pedidos ?? 0}   Conexões: ${contas?.conexoes ?? 0}`}</Text>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: !contas?.sinal }} onPress={arena.mudarSinal} style={estilos.sinal}>
          <Text style={estilos.conta}>{contas?.sinal ? "Tirar o sinal" : "Devolver o sinal"}</Text>
        </Pressable>
      </View>
      {tela === "Do Bruno" ? <PartidaDoBruno cliente={conexao.cliente} />
        : cliente && <TelaDaPartida id="treino" cliente={cliente} acompanhar={cliente.acompanhar} />}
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
  conta: { color: cores.cartao, fontSize: 14 },
  contas: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 12, backgroundColor: cores.anil },
  sinal: { minHeight: 48, justifyContent: "center", paddingHorizontal: 12, backgroundColor: cores.noite, margin: 4, borderRadius: 4 },
});
