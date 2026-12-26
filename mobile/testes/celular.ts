// Pronto: um celular de mentira. Diga o tamanho antes de desenhar a tela: celular(412, 915).
import { Dimensions } from "react-native";

export function celular(width: number, height = 800, fontScale = 1) {
  const janela = { width, height, scale: 2, fontScale };
  Dimensions.set({ window: janela, screen: janela });
}
