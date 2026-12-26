// Aula 25: um texto que o leitor de tela fala sozinho quando muda, sem a pessoa ir até ele.
import type { ReactNode } from "react";
import type { StyleProp, TextStyle } from "react-native";

export interface PropsDoAnunciado {
  children: string;
  urgente?: boolean;        // interrompe o que o leitor está dizendo
  jaNaTela?: boolean;       // não fala ao aparecer, só quando mudar: o leitor já vai ler a tela nova
  testID?: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Um Text com accessibilityLiveRegion "polite", ou "assertive" se for urgente. Isso só funciona no Android.
 * No iPhone (Platform.OS === "ios"), chame AccessibilityInfo.announceForAccessibilityWithOptions(texto, { queue })
 * quando o texto aparecer ou mudar, uma vez por texto; queue é false só no urgente. Com jaNaTela, o primeiro texto não
 * é falado. No Android, não chame: a região viva já fala, e a pessoa ouviria duas vezes.
 */
export function Anunciado(props: PropsDoAnunciado): ReactNode {
  throw new Error("aula 25: escreva aqui");
}
