import { StyleSheet, Text, View } from 'react-native';

import { useReducedTransparency } from '@/design/a11y';
import { playHaptic } from '@/design/haptics';
import { useTheme } from '@/design/theme';
import { control, gap, shape, size } from '@/design/tokens';
import { type } from '@/design/type';
import { AnimatedPressable, usePressMotion } from '@/design/usePressMotion';

export interface Option<T> {
  readonly value: T;
  readonly label: string;
}

interface OptionGridProps<T> {
  readonly options: readonly Option<T>[];
  readonly value: T | null;
  readonly onChange: (value: T) => void;
  /** Dos o tres columnas; cinco solo para la escala de 1 a 5. Nunca pastillas en fila. */
  readonly columns?: 2 | 3 | 5;
  readonly accessibilityLabel: string;
  /** Alto minimo de cada opcion; la escala de 1 a 5 las quiere mas altas. */
  readonly minHeight?: number;
  /** Rol tipografico de la etiqueta. */
  readonly big?: boolean;
}

/**
 * Opciones de eleccion unica en cuadricula de 2 o 3 columnas.
 *
 * Cada opcion es un rectangulo redondeado de vidrio; la elegida se rellena con
 * la tinta principal y el texto se invierte. Se leen como un grupo de radios.
 *
 * @param props Opciones, valor elegido, columnas y etiqueta del grupo.
 * @returns La cuadricula.
 */
export function OptionGrid<T extends string | number | boolean>(props: OptionGridProps<T>) {
  const { options, value, onChange, columns = 2, accessibilityLabel } = props;
  const rows = chunk(options, columns);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={styles.grid}
    >
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((option) => (
            <OptionTile
              key={String(option.value)}
              label={option.label}
              selected={option.value === value}
              onPress={() => onChange(option.value)}
              minHeight={props.minHeight}
              big={props.big}
            />
          ))}
          {Array.from({ length: columns - row.length }).map((_, k) => (
            <View key={`hueco-${k}`} style={styles.spacer} />
          ))}
        </View>
      ))}
    </View>
  );
}

/**
 * Parte una lista en filas del tamano dado.
 *
 * @param items Elementos.
 * @param size Elementos por fila.
 * @returns Las filas.
 */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

interface OptionTileProps {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
  readonly minHeight?: number;
  readonly big?: boolean;
}

function OptionTile({ label, selected, onPress, minHeight, big }: OptionTileProps) {
  const theme = useTheme();
  const look = useTileLook(selected);
  const press = usePressMotion();

  return (
    <AnimatedPressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={() => {
        playHaptic('selection');
        onPress();
      }}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={[styles.tile, look, minHeight === undefined ? null : { minHeight }, press.style]}
    >
      <Text
        style={[
          big ? type.digit : type.textStrong,
          styles.label,
          { color: selected ? theme.onPrimary : theme.textHigh },
        ]}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

/** Relleno y filo de una opcion: tinta si esta elegida, vidrio si no. */
function useTileLook(selected: boolean) {
  const theme = useTheme();
  const isFlat = useReducedTransparency();
  if (selected) {
    return { backgroundColor: theme.primary, borderColor: theme.primary };
  }
  return {
    backgroundColor: isFlat ? theme.solidStrong : theme.glassStrong,
    borderColor: isFlat ? theme.line : theme.hairline,
  };
}

const styles = StyleSheet.create({
  grid: { gap: gap.sm },
  row: { flexDirection: 'row', gap: gap.sm },
  spacer: { flex: 1 },
  tile: {
    flex: 1,
    minHeight: control.option,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: gap.sm,
    paddingVertical: gap.sm,
    borderRadius: shape.option,
    borderCurve: 'continuous',
    borderWidth: size.hairline,
  },
  label: { textAlign: 'center' },
});
