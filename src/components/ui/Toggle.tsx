import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useReducedMotion } from '@/design/a11y';
import { playHaptic } from '@/design/haptics';
import { timing } from '@/design/motion';
import { useTheme } from '@/design/theme';
import { control, motion, radius } from '@/design/tokens';

interface ToggleProps {
  readonly value: boolean;
  readonly onValueChange: (value: boolean) => void;
  readonly accessibilityLabel: string;
}

/** Lo que se desplaza el pulgar de apagado a encendido. */
const THUMB_TRAVEL = control.toggleWidth - control.toggleThumb - control.toggleInset * 2;

/**
 * Interruptor del rediseno: pista gris que pasa a carmin, pulgar blanco.
 *
 * Propio y no el `Switch` del sistema, que en Android pinta su propio verde
 * azulado y no deja controlar la forma. Con movimiento reducido el pulgar salta.
 *
 * @param props Valor, cambio y etiqueta accesible.
 * @returns El interruptor.
 */
export function Toggle({ value, onValueChange, accessibilityLabel }: ToggleProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(value ? THUMB_TRAVEL : 0);

  useEffect(() => {
    const target = value ? THUMB_TRAVEL : 0;
    x.value = reduceMotion ? target : withTiming(target, timing(motion.micro));
  }, [value, reduceMotion, x]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={() => {
        playHaptic('selection');
        onValueChange(!value);
      }}
      style={[styles.track, { backgroundColor: value ? theme.accent : theme.mute }]}
    >
      <Animated.View style={[styles.thumb, { backgroundColor: theme.knob }, thumb]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: control.toggleWidth,
    height: control.toggleHeight,
    borderRadius: radius.pill,
    padding: control.toggleInset,
  },
  thumb: {
    width: control.toggleThumb,
    height: control.toggleThumb,
    borderRadius: radius.pill,
  },
});
