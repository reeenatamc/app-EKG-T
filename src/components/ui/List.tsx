import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/design/theme';
import { control, gap, inset, size } from '@/design/tokens';
import { type } from '@/design/type';

/**
 * Grupo de filas dentro de una tarjeta de vidrio, separadas por una linea fina.
 *
 * @param children Las filas.
 * @returns El grupo.
 */
export function ListGroup({ children }: { readonly children: ReactNode }) {
  const theme = useTheme();
  const rows = Children.toArray(children).filter((row) => row !== null);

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

interface ListRowProps {
  readonly title: string;
  readonly subtitle?: string;
  /** Lo que va delante: una miniatura de electrocardiograma o un numero. */
  readonly leading?: ReactNode;
  /** Lo que va detras: un estado, un valor, un interruptor. */
  readonly trailing?: ReactNode;
  /** Muestra el chevron de «lleva a otra pantalla». */
  readonly chevron?: boolean;
  readonly onPress?: () => void;
  /** Titulo en carmin y con peso: «Cerrar sesion». */
  readonly danger?: boolean;
  /** Titulo en regular, para filas que son una frase y no un nombre. */
  readonly plain?: boolean;
  readonly accessibilityLabel?: string;
}

/**
 * Fila de lista del rediseno.
 *
 * @param props Textos, piezas delante y detras, y accion.
 * @returns La fila, pulsable si lleva accion.
 */
export function ListRow(props: ListRowProps) {
  const theme = useTheme();
  const body = <RowBody {...props} />;

  if (props.onPress === undefined) {
    return (
      <View
        accessible
        accessibilityLabel={props.accessibilityLabel ?? rowLabel(props)}
        style={styles.row}
      >
        {body}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole={props.chevron ? 'link' : 'button'}
      accessibilityLabel={props.accessibilityLabel ?? rowLabel(props)}
      onPress={props.onPress}
      style={({ pressed }) => [styles.row, pressed ? { backgroundColor: theme.line } : null]}
    >
      {body}
    </Pressable>
  );
}

function rowLabel({ title, subtitle }: ListRowProps): string {
  return subtitle === undefined ? title : `${title}. ${subtitle}`;
}

function RowBody({ title, subtitle, leading, trailing, chevron, danger, plain }: ListRowProps) {
  const theme = useTheme();
  const titleColor = danger ? theme.accent : theme.textHigh;
  return (
    <>
      {leading}
      <View style={styles.texts}>
        <Text
          numberOfLines={2}
          style={[
            plain ? type.text : type.textStrong,
            danger ? styles.danger : null,
            { color: titleColor },
          ]}
        >
          {title}
        </Text>
        {subtitle === undefined ? null : (
          <Text numberOfLines={2} style={[type.small, { color: theme.textLow }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {trailing}
      {chevron ? <Icon name="chevron" color={theme.mute} size={control.iconSmall} /> : null}
    </>
  );
}

/**
 * Valor gris a la derecha de una fila.
 *
 * @param text El valor.
 * @returns El texto.
 */
export function RowValue({ text }: { readonly text: string }) {
  const theme = useTheme();
  return <Text style={[type.text, { color: theme.textLow }]}>{text}</Text>;
}

const styles = StyleSheet.create({
  divider: { height: size.hairline },
  row: {
    minHeight: size.touchTarget + gap.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
    paddingVertical: inset.tile,
    paddingHorizontal: gap.lg,
  },
  texts: { flex: 1, minWidth: 0, gap: inset.hair },
  danger: { fontFamily: type.button.fontFamily },
});

/**
 * Estado a la derecha de una fila: «Listo» en verde, el resto en gris.
 *
 * Siempre texto, nunca solo color (§12.3), y sin punto delante.
 *
 * @param text Estado.
 * @param ok Cierto si es el estado terminado.
 * @returns El texto.
 */
export function RowStatus({ text, ok = false }: { readonly text: string; readonly ok?: boolean }) {
  const theme = useTheme();
  return <Text style={[type.label, { color: ok ? theme.ok : theme.textLow }]}>{text}</Text>;
}
