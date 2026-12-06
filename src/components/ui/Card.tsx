import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useReducedTransparency } from '@/design/a11y';
import { glassShadow } from '@/design/elevation';
import { useTheme, type Theme } from '@/design/theme';
import { gap, shape, size } from '@/design/tokens';

interface CardProps {
  readonly children: ReactNode;
  /** `strong` para lo que se toca o lleva mas peso; `glass` para el resto. */
  readonly tone?: 'glass' | 'strong';
  /** Relleno interior de 16. Las listas lo omiten: sus filas traen el suyo. */
  readonly padded?: boolean;
  readonly radius?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly accessibilityLabel?: string;
}

/**
 * Tarjeta de vidrio del rediseno.
 *
 * TRANSLUCIDA, SIN DESENFOQUE REAL. Una tarjeta vive dentro del contenido que se
 * desplaza, o sea dentro del objetivo de desenfoque: un BlurView ahi se
 * desenfocaria a si mismo y en Android caeria a un tinte plano (D-18). Sobre el
 * fondo casi plano del brillo, un relleno blanco translucido con filo y sombra
 * suave da exactamente la lectura de la maqueta sin pagar una pasada de GPU por
 * tarjeta. El desenfoque de verdad queda para el chrome flotante.
 *
 * Con la transparencia reducida cae a superficie opaca con filo (§12.6).
 *
 * @param props Contenido, tono, relleno, radio y estilo adicional.
 * @returns La tarjeta.
 */
export function Card({
  children,
  tone = 'glass',
  padded = false,
  radius,
  style,
  ...a11y
}: CardProps) {
  const theme = useTheme();
  const surface = cardSurface(theme, useReducedTransparency(), tone);

  return (
    <View
      accessible={a11y.accessibilityLabel !== undefined}
      accessibilityLabel={a11y.accessibilityLabel}
      style={[
        styles.card,
        glassShadow(theme.mode === 'dark' ? 'dark' : 'light'),
        surface,
        radius === undefined ? null : { borderRadius: radius },
        padded ? styles.padded : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

/**
 * Relleno y filo de la tarjeta segun el tono y la transparencia reducida.
 *
 * @returns El estilo de superficie.
 */
function cardSurface(theme: Theme, isFlat: boolean, tone: 'glass' | 'strong') {
  if (isFlat) {
    return {
      backgroundColor: tone === 'strong' ? theme.solidStrong : theme.solid,
      borderColor: theme.line,
    };
  }
  return {
    backgroundColor: tone === 'strong' ? theme.glassStrong : theme.glass,
    borderColor: theme.hairline,
  };
}

const styles = StyleSheet.create({
  card: {
    borderRadius: shape.card,
    borderCurve: 'continuous',
    borderWidth: size.hairline,
  },
  padded: { padding: gap.lg },
});
