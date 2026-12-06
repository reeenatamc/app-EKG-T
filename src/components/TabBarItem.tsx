import { StyleSheet, Text } from 'react-native';

import { TabIcon } from '@/components/icons/TabIcon';
import type { TabIconName } from '@/components/icons/tabIcons';
import { Icon } from '@/components/ui/Icon';
import { playHaptic } from '@/design/haptics';
import { useTheme } from '@/design/theme';
import { control, gap, inset, shape, size } from '@/design/tokens';
import { type } from '@/design/type';
import { AnimatedPressable, usePressMotion } from '@/design/usePressMotion';

interface TabBarItemProps {
  readonly label: string;
  readonly icon: TabIconName;
  readonly onPress: () => void;
  readonly isActive: boolean;
}

/**
 * Pestana de la barra: icono y etiqueta, en tinta si esta activa y en gris si no.
 *
 * @param props Etiqueta, icono, estado y accion.
 * @returns La pestana.
 */
export function TabBarItem({ label, icon, onPress, isActive }: TabBarItemProps) {
  const theme = useTheme();
  const press = usePressMotion();
  const color = isActive ? theme.textHigh : theme.textLow;

  return (
    <AnimatedPressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={label}
      onPress={() => {
        playHaptic('selection');
        onPress();
      }}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={[styles.item, press.style]}
    >
      <TabIcon name={icon} color={color} />
      <Text numberOfLines={1} style={[type.tab, { color }]}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

/**
 * El boton de capturar en el centro de la barra: cuadrado solido con la camara.
 *
 * No es una pestana: abre la camara a pantalla completa.
 *
 * @param label Etiqueta accesible.
 * @param onPress Abre la captura.
 * @returns El boton.
 */
export function CaptureTab({
  label,
  onPress,
}: {
  readonly label: string;
  readonly onPress: () => void;
}) {
  const theme = useTheme();
  const press = usePressMotion();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        playHaptic('selection');
        onPress();
      }}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={[styles.capture, { backgroundColor: theme.primary }, press.style]}
    >
      <Icon name="camera" color={theme.onPrimary} size={control.icon + inset.hair} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  item: {
    minWidth: control.tabCapture + gap.md,
    minHeight: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: inset.hair,
  },
  capture: {
    width: control.tabCapture,
    height: control.tabCapture,
    borderRadius: shape.control,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
