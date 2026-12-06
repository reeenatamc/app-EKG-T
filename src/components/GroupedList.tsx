import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Toggle } from '@/components/ui/Toggle';

import { FORM_ICON_PATHS, FORM_ICON_VIEWBOX } from '@/components/icons/formIcons';
import { LineIcon } from '@/components/icons/LineIcon';
import { useTheme } from '@/design/theme';
import { gap, inset, size } from '@/design/tokens';
import { type } from '@/design/type';

/**
 * Filas de un mismo bloque sobre una sola superficie, separadas por filos.
 *
 * UNA SUPERFICIE Y NO UNA PASTILLA POR FILA. El perfil eran dos pastillas con
 * sombra y un boton, cada una flotando por su cuenta: tres objetos para dos datos.
 * Agrupadas, las filas se leen como lo que son —partes de una misma ficha— y el
 * ojo recorre la lista sin saltar de caja en caja. Es la forma que ya tiene la
 * tabla de observaciones del detalle.
 *
 * El filo entre filas empieza donde empieza el texto y no en el borde, para que
 * separe filas sin cortar el bloque en trozos.
 *
 * @param children Las filas, en orden.
 * @returns El bloque.
 */
export function GroupedList({ children }: { readonly children: ReactNode }) {
  const theme = useTheme();
  const rows = Children.toArray(children);

  return (
    <Card>
      {rows.map((row, index) => (
        <Fragment key={isValidElement(row) && row.key !== null ? row.key : index}>
          {index === 0 ? null : <View style={[styles.divider, { backgroundColor: theme.line }]} />}
          {row}
        </Fragment>
      ))}
    </Card>
  );
}

interface InfoRowProps {
  readonly label: string;
  readonly value: string;
  /** Monoespaciada, cuando el valor es una cifra o una fecha (§6). */
  readonly isFigure?: boolean;
}

/** Una fila que solo informa: nombre a la izquierda y valor a la derecha. */
export function GroupedInfoRow({ label, value, isFigure = false }: InfoRowProps) {
  const theme = useTheme();

  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.row}>
      <Text style={[type.textStrong, styles.label, { color: theme.textHigh }]}>{label}</Text>
      <Text
        style={[isFigure ? type.data : type.textStrong, { color: theme.textLow }]}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

interface ToggleRowProps {
  readonly label: string;
  readonly value: boolean;
  readonly onValueChange: (value: boolean) => void;
  readonly hint?: string;
}

/**
 * Una fila con interruptor.
 *
 * El pulgar se declara por lo mismo que en `SettingsToggleRow`: sin el, Android lo
 * pinta con su verde de sistema, que es el vocabulario reservado a la alarma.
 */
export function GroupedToggleRow({ label, hint, value, onValueChange }: ToggleRowProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.label}>
        <Text style={[type.textStrong, { color: theme.textHigh }]}>{label}</Text>
        {hint === undefined ? null : (
          <Text style={[type.small, { color: theme.textLow }]}>{hint}</Text>
        )}
      </View>
      <Toggle accessibilityLabel={label} value={value} onValueChange={onValueChange} />
    </View>
  );
}

/** Una fila con un control debajo del nombre, para los que no caben al lado. */
export function GroupedControlRow({
  label,
  hint,
  children,
}: {
  readonly label: string;
  readonly hint?: string;
  readonly children: ReactNode;
}) {
  const theme = useTheme();

  return (
    <View style={styles.stacked}>
      <Text style={[type.textStrong, { color: theme.textHigh }]}>{label}</Text>
      {hint === undefined ? null : (
        <Text style={[type.small, { color: theme.textLow }]}>{hint}</Text>
      )}
      {children}
    </View>
  );
}

interface LinkRowProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly hint?: string;
  /** La flecha dice «lleva a otra pantalla». Una accion que no navega no la lleva. */
  readonly leadsSomewhere?: boolean;
  /** Valor actual en gris antes de la flecha, como el tema elegido. */
  readonly value?: string;
  /** Accion que no se deshace, como cerrar sesion: el texto va en carmin. */
  readonly danger?: boolean;
}

/**
 * Una fila que se pulsa.
 *
 * ACUSA EL DEDO OSCURECIENDO LA FILA, no encogiendola. El muelle de los botones
 * mueve un objeto suelto; aqui la fila es parte de un bloque, y encoger una sola
 * la despegaria de sus vecinas.
 */
export function GroupedLinkRow(props: LinkRowProps) {
  const { label, onPress, hint, leadsSomewhere = true, value } = props;
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole={leadsSomewhere ? 'link' : 'button'}
      accessibilityLabel={value === undefined ? label : `${label}: ${value}`}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed ? { backgroundColor: theme.line } : null]}
    >
      <View style={styles.label}>
        <Text style={[type.textStrong, { color: props.danger ? theme.accent : theme.textHigh }]}>
          {label}
        </Text>
        {hint === undefined ? null : (
          <Text style={[type.small, { color: theme.textLow }]}>{hint}</Text>
        )}
      </View>
      {value === undefined ? null : (
        <Text style={[type.text, { color: theme.textLow }]}>{value}</Text>
      )}
      {leadsSomewhere ? <Chevron /> : null}
    </Pressable>
  );
}

/** Flecha de «lleva a otra pantalla». */
function Chevron() {
  const theme = useTheme();
  return (
    <LineIcon
      path={FORM_ICON_PATHS.chevron}
      color={theme.mute}
      viewBox={FORM_ICON_VIEWBOX}
      side={size.fieldIcon}
    />
  );
}

const styles = StyleSheet.create({
  divider: { height: size.hairline },
  row: {
    minHeight: size.touchTarget + gap.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
    paddingHorizontal: gap.lg,
    paddingVertical: inset.tile,
  },
  stacked: { gap: gap.sm, paddingHorizontal: gap.lg, paddingVertical: gap.md },
  label: { flex: 1 },
});
