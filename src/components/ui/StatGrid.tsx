import { StyleSheet, Text, View } from 'react-native';

import { chunk } from '@/components/ui/OptionGrid';
import { Card } from '@/components/ui/Card';
import { useTheme } from '@/design/theme';
import { gap, inset, size } from '@/design/tokens';
import { type } from '@/design/type';

export interface Stat {
  readonly value: string;
  readonly label: string;
  /** Unidad pequena pegada a la cifra, como «lpm» o «ms». */
  readonly unit?: string;
}

interface StatGridProps {
  readonly items: readonly Stat[];
  readonly columns?: 2 | 3;
  /** `stat` para recuentos grandes; `measure` para medidas del estudio. */
  readonly size?: 'stat' | 'measure';
}

/**
 * Cuadricula de cifras con separadores finos, dentro de una tarjeta.
 *
 * Sirve para el resumen del inicio (Listos, En curso, Con error), las medidas
 * de un estudio y el cierre de la prueba. Las cifras van en la superficie de la
 * tarjeta, casi opaca, y con transparencia reducida pasan a opacas del todo.
 *
 * @param props Cifras, columnas y tamano.
 * @returns La cuadricula.
 */
export function StatGrid({ items, columns = 3, size: role = 'stat' }: StatGridProps) {
  const rows = chunk(items, columns);
  return (
    <Card tone="strong">
      {rows.map((row, r) => (
        <StatRow key={r} row={row} columns={columns} first={r === 0} role={role} />
      ))}
    </Card>
  );
}

interface StatRowProps {
  readonly row: readonly Stat[];
  readonly columns: number;
  readonly first: boolean;
  readonly role: 'stat' | 'measure';
}

function StatRow({ row, columns, first, role }: StatRowProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.row,
        first ? null : { borderTopWidth: size.hairline, borderColor: theme.line },
      ]}
    >
      {row.map((stat, c) => (
        <StatCell key={stat.label} stat={stat} first={c === 0} role={role} />
      ))}
      {Array.from({ length: columns - row.length }).map((_, k) => (
        <View key={k} style={styles.cell} />
      ))}
    </View>
  );
}

interface StatCellProps {
  readonly stat: Stat;
  readonly first: boolean;
  readonly role: 'stat' | 'measure';
}

function StatCell({ stat, first, role }: StatCellProps) {
  const theme = useTheme();
  const unit = stat.unit === undefined ? '' : ` ${stat.unit}`;
  return (
    <View
      accessible
      accessibilityLabel={`${stat.label}: ${stat.value}${unit}`}
      style={[
        styles.cell,
        first ? null : { borderLeftWidth: size.hairline, borderColor: theme.line },
      ]}
    >
      <Text style={[type[role], { color: theme.textHigh }]}>
        {stat.value}
        {stat.unit === undefined ? null : (
          <Text style={[type.label, { color: theme.textLow }]}>{unit}</Text>
        )}
      </Text>
      <Text style={[type.small, { color: theme.textLow }]}>{stat.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1, paddingVertical: inset.tile, paddingHorizontal: gap.lg, gap: inset.hair },
});
