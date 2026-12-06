import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/design/theme';
import { brand, gap, radius } from '@/design/tokens';
import { type } from '@/design/type';

/** Piezas de interfaz del modo prueba: opciones, escala de 1 a 5 y estrellas. */

interface ChoiceProps<T extends string | number | boolean> {
  readonly options: readonly { readonly value: T; readonly label: string }[];
  readonly value: T | null;
  readonly onChange: (value: T) => void;
}

export function ChoiceRow<T extends string | number | boolean>({
  options,
  value,
  onChange,
}: ChoiceProps<T>) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[
              styles.chip,
              {
                borderColor: on ? ACCENT : theme.edge,
                backgroundColor: on ? ACCENT : theme.surface,
              },
            ]}
          >
            <Text style={[type.caption, { color: on ? '#FFFFFF' : theme.textHigh }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const LIKERT = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }));

export function LikertQuestion({
  index,
  text,
  value,
  onChange,
}: {
  readonly index: number;
  readonly text: string;
  readonly value: number | null;
  readonly onChange: (v: number) => void;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.edge }]}>
      <Text style={[type.body, { color: theme.textHigh }]}>
        {index}. {text}
      </Text>
      <ChoiceRow options={LIKERT} value={value} onChange={onChange} />
      <View style={styles.scaleLegend}>
        <Text style={[type.caption, styles.legendText, { color: theme.textLow }]}>
          1 = Nada de acuerdo
        </Text>
        <Text
          style={[type.caption, styles.legendText, styles.legendRight, { color: theme.textLow }]}
        >
          5 = Muy de acuerdo
        </Text>
      </View>
    </View>
  );
}

export function Stars({
  value,
  onChange,
}: {
  readonly value: number;
  readonly onChange: (v: number) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          accessibilityRole="button"
          accessibilityLabel={`${n} de 5`}
          onPress={() => onChange(n)}
          hitSlop={8}
        >
          <Text style={[styles.star, { color: n <= value ? STAR : theme.gridBold }]}>★</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function TrialCard({ children }: { readonly children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.edge }]}>
      {children}
    </View>
  );
}

const ACCENT = brand.carmine;
const STAR = '#F2A900';

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.sm },
  chip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: gap.lg,
    paddingVertical: gap.sm,
    minWidth: 44,
    alignItems: 'center',
  },
  card: { borderWidth: 1, borderRadius: radius.tile, padding: gap.lg, gap: gap.md },
  scaleLegend: { flexDirection: 'row', justifyContent: 'space-between', gap: gap.sm },
  // flexShrink: sin esto, en pantallas de 360 dp el texto se salia de la tarjeta.
  legendText: { flexShrink: 1 },
  legendRight: { textAlign: 'right' },
  stars: { flexDirection: 'row', gap: gap.md, justifyContent: 'center' },
  star: { fontSize: 40 },
});
