import { render, screen } from '@testing-library/react-native';
import { StyleSheet, type ViewStyle } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';

import { colors, fontFamily, layout, radius, spacing, touchTarget } from '@/ui';

import { ALTURA_DA_PILULA, criarTabBarOptions } from '../tabBarOptions';

const SEM_INSET: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const CELULAR = 393;

function estiloDaBarra(insets: EdgeInsets = SEM_INSET, larguraJanela = CELULAR): ViewStyle {
  return StyleSheet.flatten(criarTabBarOptions({ insets, larguraJanela }).tabBarStyle) as ViewStyle;
}

async function renderPilula(insets: EdgeInsets = SEM_INSET, larguraJanela = CELULAR): Promise<ViewStyle> {
  const { tabBarBackground } = criarTabBarOptions({ insets, larguraJanela });
  await render(<>{tabBarBackground?.()}</>);
  return StyleSheet.flatten(screen.getByTestId('tab-bar-pilula').props.style) as ViewStyle;
}

// Tab bar com ícone acima do rótulo (NAV-01) e cores de token (NAV-01, AC 2).
describe('tabBarOptions (NAV-01)', () => {
  const opcoes = criarTabBarOptions({ insets: SEM_INSET, larguraJanela: CELULAR });

  it('rótulo sempre abaixo do ícone, também no tablet', () => {
    expect(opcoes.tabBarLabelPosition).toBe('below-icon');
  });

  it('ativa em textPrimary e inativa em textBody', () => {
    expect(opcoes.tabBarActiveTintColor).toBe(colors.textPrimary);
    expect(opcoes.tabBarInactiveTintColor).toBe(colors.textBody);
  });

  it('rótulo em Inter medium e alvo de toque de 44pt', () => {
    expect(opcoes.tabBarLabelStyle).toMatchObject({ fontFamily: fontFamily.medium });
    expect(opcoes.tabBarItemStyle).toMatchObject({ minHeight: touchTarget });
  });
});

// Barra flutuante: pílula solta das bordas, sem cobrir o conteúdo da tela.
describe('tab bar flutuante', () => {
  it('fica por cima da tela com a faixa transparente: só a pílula é opaca', () => {
    expect(estiloDaBarra()).toMatchObject({
      position: 'absolute',
      backgroundColor: 'transparent',
      borderTopWidth: 0,
      elevation: 0,
    });
  });

  it('some com o teclado aberto, para não subir por cima dos campos', () => {
    expect(criarTabBarOptions({ insets: SEM_INSET, larguraJanela: CELULAR }).tabBarHideOnKeyboard).toBe(true);
  });

  it('não descola de baixo com inset 0 (barra de gestos oculta): respiro mínimo de spacing.base', () => {
    expect(estiloDaBarra().paddingBottom).toBe(spacing.base);
  });

  it('com inset inferior, fica acima da área do sistema com respiro extra', () => {
    expect(estiloDaBarra({ ...SEM_INSET, bottom: 24 }).paddingBottom).toBe(24 + spacing.sm);
  });

  it('a altura declarada soma pílula e respiros, para o navegador reservar o espaço certo', () => {
    expect(estiloDaBarra().height).toBe(spacing.sm + ALTURA_DA_PILULA + spacing.base);
    expect(ALTURA_DA_PILULA).toBeGreaterThanOrEqual(touchTarget);
  });

  it('no celular, a pílula fica solta spacing.base das laterais', async () => {
    expect(estiloDaBarra().paddingHorizontal).toBe(spacing.base);
    expect(await renderPilula()).toMatchObject({ left: spacing.base, right: spacing.base });
  });

  it('no tablet, a pílula fica na coluna de conteúdo, centralizada', async () => {
    const largura = 1024;
    const lados = (largura - layout.contentMaxWidth) / 2;
    expect(estiloDaBarra(SEM_INSET, largura).paddingHorizontal).toBe(lados);
    expect(await renderPilula(SEM_INSET, largura)).toMatchObject({ left: lados, right: lados });
  });

  it('pílula surface com borda hairline e cantos de pílula, nas mesmas margens das abas', async () => {
    expect(await renderPilula()).toMatchObject({
      position: 'absolute',
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: radius.pill,
      top: spacing.sm,
      bottom: spacing.base,
    });
  });
});
