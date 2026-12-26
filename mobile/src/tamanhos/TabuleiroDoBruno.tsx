// Aula 26, pronto: o tabuleiro do Bruno. As 64 casas numa View só, que passa para a linha de baixo quando enche.
// Com 360, 393 e 411 pontos de tela, fica igual ao seu. Com 412, não.
import { View } from "react-native";
import type { EstadoDamas } from "../../../contracts/arena.ts";
import { cores } from "../tema.ts";

export function TabuleiroDoBruno({ estado, largura }: { estado: EstadoDamas; largura: number }) {
  const lado = Math.round(largura / 8);          // "o Math.floor deixava uma faixa sobrando do lado"
  return (
    <View accessibilityLabel="Tabuleiro do Bruno" style={{ width: largura, flexDirection: "row", flexWrap: "wrap" }}>
      {[...estado.tabuleiro.join("")].map((peca, i) => {
        const escura = (Math.floor(i / 8) + i) % 2 === 1;
        return (
          <View key={i} testID={"bruno-" + i} style={{ width: lado, height: lado, alignItems: "center", justifyContent: "center",
            backgroundColor: escura ? cores.casa : cores.lilas }}>
            {peca !== "." && <View style={{ width: lado * 0.76, height: lado * 0.76, borderRadius: lado, borderWidth: 1,
              borderColor: cores.noite, backgroundColor: peca.toLowerCase() === "b" ? cores.cartao : cores.noite }} />}
          </View>
        );
      })}
    </View>
  );
}
