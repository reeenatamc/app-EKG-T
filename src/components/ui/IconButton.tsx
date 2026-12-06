import { StyleSheet } from 'react-native';

import type { UiIconName } from '@/components/icons/uiIcons';
import { Icon } from '@/components/ui/Icon';
import { useReducedTransparency } from '@/design/a11y';
import { useTheme } from '@/design/theme';
import { cameraChrome, control, shape, size } from '@/design/tokens';
import { AnimatedPressable, usePressMotion } from '@/design/usePressMotion';

interface IconButtonProps {
  readonly icon: UiIconName;
  /** Etiqueta accesible: el icono solo no dice nada a un lector de pantalla. */
  readonly label: string;
  readonly onPress: () => void;
  /**
   * `glass` sobre el fondo de la app; `camera` sobre el video, siempre oscuro;
   * `solid` en tinta principal, para la accion de una tarjeta.
   */
  readonly tone?: 'glass' | 'camera' | 'solid';
  /** Lado del boton; por defecto el minimo tactil de 44. */
  readonly side?: number;
}

/**
 * Boton de icono: cuadrado de vidrio de 44 con radio 14.
 *
 * Es el boton de volver de todas las cabeceras y los controles de la camara.
 * Con la transparencia reducida, el vidrio pasa a superficie opaca.
 *
 * @param props Icono, etiqueta, accion y tono.
 * @returns El boton.
 */
export function IconButton({
  icon,
  label,
  onPress,
  tone = 'glass',
  side = control.iconButton,
}: IconButtonProps) {
  const look = useIconButtonLook(tone);
  const press = usePressMotion();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={[styles.button, { width: side, height: side }, look.box, press.style]}
    >
      <Icon name={icon} color={look.color} />
    </AnimatedPressable>
  );
}

/**
 * Colores del boton: vidrio del tema, o vidrio blanco tenue sobre la camara.
 *
 * @param tone Tono pedido.
 * @returns Relleno, filo y color del icono.
 */
function useIconButtonLook(tone: 'glass' | 'camera' | 'solid') {
  const theme = useTheme();
  const isFlat = useReducedTransparency();
  if (tone === 'solid') {
    return {
      box: { backgroundColor: theme.primary, borderColor: theme.primary },
      color: theme.onPrimary,
    };
  }
  if (tone === 'camera') {
    return {
      box: { backgroundColor: cameraChrome.glass, borderColor: cameraChrome.border },
      color: cameraChrome.ink,
    };
  }
  return {
    box: {
      backgroundColor: isFlat ? theme.solidStrong : theme.glass,
      borderColor: isFlat ? theme.line : theme.hairline,
    },
    color: theme.textHigh,
  };
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: shape.iconButton,
    borderCurve: 'continuous',
    borderWidth: size.hairline,
  },
});
