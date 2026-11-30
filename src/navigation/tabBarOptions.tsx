import { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabNavigationOptions } from 'expo-router/tabs';

import { colors, controlHeight, fontFamily, indicatorSize, layout, radius, shadow, spacing, touchTarget, typography } from '@/ui';

// Tab bar flutuante (DESIGN_CYAN §7 Navegação): uma pílula `surface` com borda hairline, solta das
// bordas da tela. O ícone de cada aba é definido no layout das abas, a partir do menu.
//
// A barra fica por cima da tela (`position: 'absolute'`) e a faixa em volta da pílula é transparente:
// o conteúdo rola por trás e aparece dos lados e embaixo dela. Só a pílula é opaca.
// Para nada ficar escondido atrás dela, o Screen lê a altura da barra (BottomTabBarHeightContext) e
// reserva esse espaço no fim da rolagem e embaixo do FAB e do Snackbar.

// Altura da pílula: ícone (30) + rótulo (16) cabem com folga, e o alvo de toque passa de 44.
export const ALTURA_DA_PILULA = controlHeight + spacing.base;

// Respiro mínimo até a borda de baixo. Celular com a barra de gestos oculta (ex.: Xiaomi/MIUI) informa
// inset inferior 0, e a barra colava no fim da tela; com inset (gestos visíveis, botões, iPhone) a
// pílula fica acima da área do sistema com um respiro extra.
function margemInferior(insetInferior: number) {
  return Math.max(insetInferior + spacing.sm, spacing.base);
}

// No tablet a pílula fica na mesma coluna de 720 do conteúdo, centralizada; no celular, solta
// `spacing.base` das laterais (respeitando o notch quando o celular está deitado).
function margemLateral(larguraJanela: number, insets: EdgeInsets) {
  const minima = Math.max(spacing.base, insets.left, insets.right);
  if (larguraJanela < layout.tablet) return minima;
  return Math.max(minima, (larguraJanela - layout.contentMaxWidth) / 2);
}

type Medidas = { insets: EdgeInsets; larguraJanela: number };

export function criarTabBarOptions({ insets, larguraJanela }: Medidas): BottomTabNavigationOptions {
  const baixo = margemInferior(insets.bottom);
  const lados = margemLateral(larguraJanela, insets);

  return {
    headerShown: false,
    sceneStyle: { backgroundColor: colors.canvas },
    // A faixa da barra é transparente e sem borda; o padding coloca as abas dentro da pílula.
    // A altura é explícita para o navegador saber o tamanho real e repassar às telas
    // (BottomTabBarHeightContext), que reservam esse espaço.
    tabBarStyle: {
      position: 'absolute',
      height: spacing.sm + ALTURA_DA_PILULA + baixo,
      paddingTop: spacing.sm,
      paddingBottom: baixo,
      paddingHorizontal: lados,
      // Não é cor de marca: é a ausência de fundo, para o conteúdo aparecer em volta da pílula.
      backgroundColor: 'transparent',
      borderTopWidth: 0,
      // O navegador põe elevation 8 na barra; a sombra agora é só da pílula.
      elevation: 0,
    },
    // Com a barra por cima da tela, o teclado a empurraria para cima dos campos: ela some enquanto ele
    // está aberto.
    tabBarHideOnKeyboard: true,
    tabBarBackground: () => <PilulaDaTabBar baixo={baixo} lados={lados} />,
    tabBarActiveTintColor: colors.textPrimary,
    tabBarInactiveTintColor: colors.textBody,
    tabBarLabelStyle: { ...typography.caption, fontFamily: fontFamily.medium },
    // O ícone vem dentro da pílula de aba ativa (TabBarIcon); a caixa do ícone precisa ter o tamanho
    // dela, senão a pílula encosta no rótulo.
    tabBarIconStyle: { width: indicatorSize.tabWidth, height: indicatorSize.tabHeight },
    // Ícone em cima e rótulo embaixo em qualquer largura; sem isso, a partir de 768 (tablet) o rótulo
    // vai para o lado do ícone.
    tabBarLabelPosition: 'below-icon',
    // Alvo de toque mínimo de 44pt mesmo com o rótulo pequeno.
    tabBarItemStyle: { minHeight: touchTarget, justifyContent: 'center' },
  };
}

// Opções da tab bar para as medidas atuais: recalcula ao girar, dividir a tela ou mudar o inset.
export function useTabBarOptions(): BottomTabNavigationOptions {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return useMemo(() => criarTabBarOptions({ insets, larguraJanela: width }), [insets, width]);
}

// O fundo da barra: a pílula branca, posicionada nas mesmas margens que o padding dá às abas.
function PilulaDaTabBar({ baixo, lados }: { baixo: number; lados: number }) {
  return (
    <View
      testID="tab-bar-pilula"
      style={[styles.pilula, { top: spacing.sm, bottom: baixo, left: lados, right: lados }]}
    />
  );
}

const styles = StyleSheet.create({
  pilula: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    // Sombra leve de destaque: a pílula se separa do canvas sem pesar como o FAB.
    ...shadow.card,
  },
});
