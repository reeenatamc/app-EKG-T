import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import type { UiIconName } from '@/components/icons/uiIcons';
import { Icon } from '@/components/ui/Icon';
import { useReducedTransparency } from '@/design/a11y';
import { useTheme, type Theme } from '@/design/theme';
import { control, gap, opacity, shape, size } from '@/design/tokens';
import { type } from '@/design/type';
import { AnimatedPressable, usePressMotion } from '@/design/usePressMotion';

/**
 * Papel del boton.
 *
 * - `primary`: relleno solido casi negro (casi blanco en oscuro). La accion
 *   principal de la pantalla. Solo texto: sin flecha.
 * - `secondary`: vidrio con filo, para la segunda accion.
 * - `link`: texto subrayado, para salidas como «Ya tengo cuenta» o «No sé».
 * - `quiet`: texto gris sin subrayar, para «Saltar» o «Entrar con la contrasena».
 */
export type ButtonVariant = 'primary' | 'secondary' | 'link' | 'quiet';

interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: ButtonVariant;
  /** Impide pulsarlo dos veces mientras una peticion esta en curso. */
  readonly disabled?: boolean;
  /** Muestra un indicador en lugar de la etiqueta y lo deshabilita. */
  readonly busy?: boolean;
  /** Icono delante de la etiqueta. Acompana al texto, nunca lo sustituye. */
  readonly icon?: UiIconName;
  readonly accessibilityHint?: string;
  readonly style?: StyleProp<ViewStyle>;
}

/**
 * Boton del rediseno: rectangulo redondeado de 56 de alto y radio 16.
 *
 * El carmin no rellena botones: la accion principal es tinta solida y el carmin
 * se queda en los detalles. Al tocarlo se hunde un 3 % con el muelle de §11, y
 * con movimiento reducido no se mueve.
 *
 * @param props Etiqueta, accion, papel, estado e icono.
 * @returns El boton.
 */
export function Button(props: ButtonProps) {
  const { label, onPress, variant = 'primary', disabled = false, busy = false } = props;
  const theme = useTheme();
  const press = usePressMotion();
  const isFlat = useReducedTransparency();
  const look = buttonLook(variant, theme, isFlat);
  const isOff = disabled || busy;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={props.accessibilityHint}
      accessibilityState={{ disabled: isOff, busy }}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={isOff}
      style={[look.box, isOff ? styles.disabled : null, press.style, props.style]}
    >
      <ButtonContent
        label={label}
        color={look.color}
        variant={variant}
        busy={busy}
        icon={props.icon}
      />
    </AnimatedPressable>
  );
}

interface ContentProps {
  readonly label: string;
  readonly color: string;
  readonly variant: ButtonVariant;
  readonly busy: boolean;
  readonly icon?: UiIconName;
}

function ButtonContent({ label, color, variant, busy, icon }: ContentProps) {
  if (busy) {
    return <ActivityIndicator color={color} />;
  }

  return (
    <View style={styles.content}>
      {icon === undefined ? null : <Icon name={icon} color={color} />}
      <Text
        numberOfLines={2}
        style={[
          variant === 'link' || variant === 'quiet' ? type.textStrong : type.button,
          variant === 'link' ? styles.underline : null,
          styles.center,
          { color },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

/**
 * Caja y color de etiqueta de cada papel.
 *
 * @param variant Papel del boton.
 * @param theme Tema en curso.
 * @param isFlat Cierto con la transparencia reducida: el vidrio pasa a opaco.
 * @returns El estilo de la caja y el color del texto.
 */
function buttonLook(variant: ButtonVariant, theme: Theme, isFlat: boolean) {
  if (variant === 'primary') {
    return { box: [styles.solid, { backgroundColor: theme.primary }], color: theme.onPrimary };
  }
  if (variant === 'secondary') {
    const fill = isFlat ? theme.solidStrong : theme.glassStrong;
    const box = [
      styles.solid,
      styles.edged,
      { backgroundColor: fill, borderColor: theme.hairline },
    ];
    return { box, color: theme.textHigh };
  }
  return { box: [styles.text], color: variant === 'link' ? theme.textHigh : theme.textLow };
}

const styles = StyleSheet.create({
  solid: {
    minHeight: control.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: gap.xl,
    borderRadius: shape.control,
    borderCurve: 'continuous',
  },
  edged: { borderWidth: size.hairline },
  text: {
    minHeight: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: gap.md,
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
  underline: { textDecorationLine: 'underline' },
  center: { textAlign: 'center' },
  disabled: { opacity: opacity.disabled },
});
