import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/design/theme';
import { gap, inset, layout, size } from '@/design/tokens';
import { type } from '@/design/type';

interface SectionHeaderProps {
  readonly title: string;
  /** Enlace subrayado a la derecha, como «Ver todo». */
  readonly linkLabel?: string;
  readonly onLink?: () => void;
  /** Texto gris a la derecha cuando no hay enlace, como un recuento. */
  readonly aside?: string;
}

/**
 * Cabecera de seccion: titulo de 17 a la izquierda y enlace o recuento a la derecha.
 *
 * @param props Titulo y lo que va a la derecha.
 * @returns La cabecera.
 */
export function SectionHeader({ title, linkLabel, onLink, aside }: SectionHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <Text accessibilityRole="header" style={[type.sectionTitle, { color: theme.textHigh }]}>
        {title}
      </Text>
      {linkLabel !== undefined && onLink !== undefined ? (
        <Pressable accessibilityRole="link" onPress={onLink} hitSlop={gap.md} style={styles.link}>
          <Text style={[type.textStrong, styles.underline, { color: theme.textHigh }]}>
            {linkLabel}
          </Text>
        </Pressable>
      ) : null}
      {aside === undefined ? null : (
        <Text style={[type.small, { color: theme.textLow }]}>{aside}</Text>
      )}
    </View>
  );
}

/**
 * Etiqueta pequena de un grupo, como «Hoy», «Preferencias» o la pregunta de un
 * grupo de opciones.
 *
 * @param text Texto de la etiqueta.
 * @returns La etiqueta.
 */
export function GroupLabel({ text }: { readonly text: string }) {
  const theme = useTheme();
  return <Text style={[type.label, styles.group, { color: theme.textLow }]}>{text}</Text>;
}

/**
 * Nota final gris: el aviso clinico o la aclaracion de una puntuacion.
 *
 * Una linea pequena al final, nunca una caja tenida.
 *
 * @param text Texto de la nota.
 * @returns La nota.
 */
export function Note({ text }: { readonly text: string }) {
  const theme = useTheme();
  return <Text style={[type.small, styles.note, { color: theme.textLow }]}>{text}</Text>;
}

/**
 * Aviso en linea de un formulario: que falta o que fallo.
 *
 * Texto en tinta, sin caja tenida. Se anuncia al lector de pantalla al aparecer.
 *
 * @param text Aviso, o nada para no pintar nada.
 * @returns El aviso.
 */
export function InlineMessage({ text }: { readonly text: string | null }) {
  const theme = useTheme();
  if (text === null) {
    return null;
  }
  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[type.textStrong, styles.message, { color: theme.textHigh }]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  message: { marginVertical: gap.md, marginHorizontal: gap.xs },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: layout.sectionTop,
    marginBottom: layout.sectionBottom,
    marginHorizontal: inset.hair,
  },
  link: { minHeight: size.hairline },
  underline: { textDecorationLine: 'underline' },
  group: { marginTop: layout.labelTop, marginBottom: gap.sm, marginHorizontal: gap.xs },
  note: { marginTop: inset.tile, paddingHorizontal: gap.xs },
});
