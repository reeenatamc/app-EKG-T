import { Canvas, Group, Path } from '@shopify/react-native-skia';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { UI_ICON_PATHS, UI_ICON_VIEWBOX } from '@/components/icons/uiIcons';
import { OptionGrid } from '@/components/ui/OptionGrid';
import { UI_TEXT } from '@/constants/uiText';
import { playHaptic } from '@/design/haptics';
import { useTheme } from '@/design/theme';
import { control, gap, size } from '@/design/tokens';
import { type } from '@/design/type';

const STAR_COUNT = 5;
const STAR_STROKE = 1.5;

interface StarsProps {
  readonly value: number;
  readonly onChange: (value: number) => void;
  readonly accessibilityLabel: string;
}

/**
 * Cinco estrellas de linea; las elegidas se rellenan de carmin.
 *
 * @param props Valor, cambio y etiqueta del grupo.
 * @returns Las estrellas.
 */
export function Stars({ value, onChange, accessibilityLabel }: StarsProps) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={styles.stars}
    >
      {Array.from({ length: STAR_COUNT }, (_, i) => i + 1).map((n) => (
        <Pressable
          key={n}
          accessibilityRole="radio"
          accessibilityState={{ selected: n === value }}
          accessibilityLabel={UI_TEXT.starsOf(n)}
          hitSlop={gap.sm}
          onPress={() => {
            playHaptic('selection');
            onChange(n);
          }}
          style={styles.starHit}
        >
          <Star filled={n <= value} />
        </Pressable>
      ))}
    </View>
  );
}

function Star({ filled }: { readonly filled: boolean }) {
  const theme = useTheme();
  const scale = control.star / UI_ICON_VIEWBOX;
  const color = filled ? theme.accent : theme.mute;
  const path = UI_ICON_PATHS.star;
  if (path === null) {
    return null;
  }
  return (
    <Canvas style={styles.star}>
      <Group transform={[{ scale }]}>
        {filled ? <Path path={path} color={color} style="fill" /> : null}
        <Path
          path={path}
          color={color}
          style="stroke"
          strokeWidth={STAR_STROKE}
          strokeJoin="round"
        />
      </Group>
    </Canvas>
  );
}

interface ScaleProps {
  readonly value: number | null;
  readonly onChange: (value: number) => void;
  readonly lowLabel: string;
  readonly highLabel: string;
  readonly accessibilityLabel: string;
}

const SCALE = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }));

/**
 * Escala de 1 a 5 en cinco cuadrados, con las etiquetas de los extremos debajo.
 *
 * @param props Valor, cambio y textos de los extremos.
 * @returns La escala.
 */
export function Scale({ value, onChange, lowLabel, highLabel, accessibilityLabel }: ScaleProps) {
  const theme = useTheme();
  return (
    <View style={styles.scale}>
      <OptionGrid
        options={SCALE}
        value={value}
        onChange={onChange}
        columns={5}
        accessibilityLabel={accessibilityLabel}
        minHeight={control.scaleCell}
        big
      />
      <View style={styles.ends}>
        <Text style={[type.small, styles.end, { color: theme.textLow }]}>{lowLabel}</Text>
        <Text style={[type.small, styles.end, styles.right, { color: theme.textLow }]}>
          {highLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: gap.md },
  starHit: { minWidth: size.touchTarget, minHeight: size.touchTarget, justifyContent: 'center' },
  star: { width: control.star, height: control.star },
  scale: { gap: gap.sm },
  ends: { flexDirection: 'row', justifyContent: 'space-between', gap: gap.md },
  end: { flexShrink: 1 },
  right: { textAlign: 'right' },
});
