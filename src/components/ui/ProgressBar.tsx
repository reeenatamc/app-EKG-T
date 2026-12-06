import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/design/theme';
import { control, shape } from '@/design/tokens';

interface ProgressBarProps {
  /** Fraccion de 0 a 1. */
  readonly value: number;
  /** `muted` pinta el relleno en gris: una puntuacion baja que no destaca. */
  readonly muted?: boolean;
  readonly accessibilityLabel?: string;
}

/**
 * Barra fina de avance o de puntuacion: pista de separador y relleno carmin.
 *
 * El carmin aqui es detalle, no relleno de superficie: cuatro puntos de alto.
 *
 * @param props Fraccion, tono y etiqueta accesible.
 * @returns La barra.
 */
export function ProgressBar({ value, muted = false, accessibilityLabel }: ProgressBarProps) {
  const theme = useTheme();
  const clamped = Math.min(1, Math.max(0, value));

  return (
    <View
      accessible={accessibilityLabel !== undefined}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[styles.track, { backgroundColor: theme.line }]}
    >
      <View
        style={[
          styles.fill,
          { width: `${clamped * 100}%`, backgroundColor: muted ? theme.mute : theme.accent },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: control.progress, borderRadius: shape.bar, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: shape.bar },
});
