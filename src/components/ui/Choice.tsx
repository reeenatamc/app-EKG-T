import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useReducedTransparency } from '@/design/a11y';
import { playHaptic } from '@/design/haptics';
import { useTheme } from '@/design/theme';
import { control, gap, inset, shape, size } from '@/design/tokens';
import { type } from '@/design/type';

/**
 * Radio: anillo gris que se llena de carmin al elegirlo.
 *
 * @param selected Cierto si esta elegido.
 * @returns El anillo.
 */
export function Radio({ selected }: { readonly selected: boolean }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.radio,
        selected
          ? { borderColor: theme.accent, borderWidth: control.radioFill }
          : { borderColor: theme.mute, borderWidth: control.radioRing },
      ]}
    />
  );
}

interface RadioTileProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly selected: boolean;
  readonly onPress: () => void;
}

/**
 * Tarjeta elegible con radio, titulo y una linea de apoyo.
 *
 * Para elecciones que necesitan explicarse: el tipo de uso al registrarse o el
 * formato de la hoja antes de enviar. La elegida lleva filo de tinta.
 *
 * @param props Textos, estado y accion.
 * @returns La tarjeta.
 */
export function RadioTile({ title, subtitle, selected, onPress }: RadioTileProps) {
  const theme = useTheme();
  const isFlat = useReducedTransparency();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={subtitle === undefined ? title : `${title}. ${subtitle}`}
      onPress={() => {
        playHaptic('selection');
        onPress();
      }}
      style={[
        styles.tile,
        { backgroundColor: isFlat ? theme.solidStrong : theme.glassStrong },
        selected
          ? { borderColor: theme.textHigh, borderWidth: control.focusRing }
          : { borderColor: theme.hairline, borderWidth: size.hairline },
      ]}
    >
      <Radio selected={selected} />
      <View style={styles.texts}>
        <Text style={[type.textStrong, { color: theme.textHigh }]}>{title}</Text>
        {subtitle === undefined ? null : (
          <Text style={[type.small, { color: theme.textLow }]}>{subtitle}</Text>
        )}
      </View>
    </Pressable>
  );
}

interface CheckboxProps {
  readonly checked: boolean;
  readonly onToggle: () => void;
  readonly accessibilityLabel: string;
  readonly children: ReactNode;
}

/**
 * Casilla con su texto al lado, como el consentimiento de la prueba.
 *
 * @param props Estado, accion, etiqueta accesible y el texto visible.
 * @returns La casilla.
 */
export function Checkbox({ checked, onToggle, accessibilityLabel, children }: CheckboxProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      onPress={onToggle}
      style={styles.check}
    >
      <View
        style={[
          styles.box,
          checked
            ? { backgroundColor: theme.primary, borderColor: theme.primary }
            : { borderColor: theme.mute },
        ]}
      >
        {checked ? <Icon name="check" color={theme.onPrimary} size={control.iconSmall} /> : null}
      </View>
      <View style={styles.texts}>{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  radio: {
    width: control.radio,
    height: control.radio,
    borderRadius: control.radio / 2,
    marginTop: inset.hair,
  },
  tile: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: gap.md,
    padding: inset.tile,
    borderRadius: shape.tile,
    borderCurve: 'continuous',
  },
  texts: { flex: 1, gap: inset.hair },
  check: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: gap.md,
    minHeight: size.touchTarget,
  },
  box: {
    width: control.checkbox,
    height: control.checkbox,
    borderRadius: shape.check,
    borderWidth: control.radioRing,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: size.hairline,
  },
});
