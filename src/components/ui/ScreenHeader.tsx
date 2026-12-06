import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/ui/IconButton';
import { NAV_TEXT } from '@/constants/shellText';
import { useTheme } from '@/design/theme';
import { control, gap, inset } from '@/design/tokens';
import { type } from '@/design/type';

interface ScreenHeaderProps {
  /** Salida de la pantalla. Solo en las pantallas que se apilan sobre otra. */
  readonly onBack?: () => void;
  /** `close` para salir de un flujo (analizando, camara) en vez de volver un paso. */
  readonly backIcon?: 'back' | 'close';
  /** Etiqueta de paso o de hoja a la derecha: «Paso 1 de 3», «Modo prueba», «Hoja 2». */
  readonly label?: string;
  /** Pieza propia a la izquierda, en lugar del boton de volver (el saludo del inicio). */
  readonly left?: ReactNode;
  /** Pieza propia a la derecha, en lugar de la etiqueta (compartir, avatar). */
  readonly right?: ReactNode;
}

/**
 * Cabecera comun de todas las pantallas: boton de vidrio a la izquierda y la
 * etiqueta de paso o una accion a la derecha.
 *
 * @param props Salida, etiqueta y piezas propias.
 * @returns La fila de cabecera.
 */
export function ScreenHeader({ onBack, backIcon = 'back', label, left, right }: ScreenHeaderProps) {
  const theme = useTheme();
  const backLabel = backIcon === 'close' ? NAV_TEXT.close : NAV_TEXT.back;

  return (
    <View style={styles.row}>
      <View style={styles.side}>
        {left ??
          (onBack === undefined ? null : (
            <IconButton icon={backIcon} label={backLabel} onPress={onBack} />
          ))}
      </View>
      {right ??
        (label === undefined ? null : (
          <Text style={[type.label, { color: theme.textLow }]}>{label}</Text>
        ))}
    </View>
  );
}

interface ScreenTitleProps {
  readonly title: string;
  /** Linea pequena sobre el titular: «Hoy, 10:42 · 3×4 + ritmo». */
  readonly eyebrow?: string;
  /** Linea de apoyo bajo el titular. */
  readonly subtitle?: string;
  /** Centrado, como en el desbloqueo. */
  readonly centered?: boolean;
}

/**
 * Titular de la pantalla con su antetitulo y su linea de apoyo.
 *
 * @param props Textos.
 * @returns El bloque de titular.
 */
export function ScreenTitle({ title, eyebrow, subtitle, centered = false }: ScreenTitleProps) {
  const theme = useTheme();
  const align = centered ? styles.centered : null;

  return (
    <View style={styles.title}>
      {eyebrow === undefined ? null : (
        <Text style={[type.label, styles.eyebrow, { color: theme.textLow }]}>{eyebrow}</Text>
      )}
      <Text accessibilityRole="header" style={[type.title, align, { color: theme.textHigh }]}>
        {title}
      </Text>
      {subtitle === undefined ? null : (
        <Text style={[type.text, styles.subtitle, align, { color: theme.textLow }]}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}

/**
 * Saludo de dos lineas: la primera en gris, el nombre en tinta. Es el unico
 * sitio de la app con titular de dos tonos.
 *
 * @param lead Primera linea, como «Buenas tardes,».
 * @param name Segunda linea, el nombre.
 * @returns El saludo.
 */
export function Greeting({ lead, name }: { readonly lead: string; readonly name: string }) {
  const theme = useTheme();

  return (
    <Text accessibilityRole="header" style={[type.greeting, { color: theme.textHigh }]}>
      <Text style={{ color: theme.textLow }}>{lead}</Text>
      {'\n'}
      {name}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: control.iconButton,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: gap.sm,
    marginBottom: gap.xl,
    gap: gap.md,
  },
  side: { flexShrink: 1 },
  title: { marginBottom: gap.xs },
  eyebrow: { marginBottom: gap.sm - inset.hair },
  subtitle: { marginTop: gap.sm },
  centered: { textAlign: 'center' },
});
