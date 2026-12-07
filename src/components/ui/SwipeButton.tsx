import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { SWIPE_TEXT } from '@/constants/uiText';
import { useReducedMotion } from '@/design/a11y';
import { playHaptic } from '@/design/haptics';
import { spring, timing } from '@/design/motion';
import {
  clampDrag,
  isConfirmed,
  labelOpacity,
  swipeProgress,
  swipeTravel,
} from '@/design/swipeMath';
import { useTheme } from '@/design/theme';
import { control, motion, opacity, shape, swipe } from '@/design/tokens';
import { type } from '@/design/type';

interface SwipeButtonProps {
  /** Etiqueta de una linea y sin flecha: la flecha la lleva el pomo. */
  readonly label: string;
  readonly onConfirm: () => void;
  readonly disabled?: boolean;
  /** Mientras la accion confirmada trabaja, el boton se queda en «Listo». */
  readonly busy?: boolean;
}

/**
 * Deslizar para confirmar.
 *
 * SOLO PARA CONFIRMAR, nunca para navegar: entrar a la prueba, seguir tras
 * comprobar las esquinas, enviar a analizar y responder «¿Qué crees que es?».
 * Exige un gesto deliberado donde un toque accidental tendria coste.
 *
 * Se arrastra el pomo; detras crece un relleno carmin y la etiqueta se apaga.
 * Pasado el 86 % del recorrido confirma: el pomo muestra una marca, la etiqueta
 * dice «Listo», vibra y llama a `onConfirm`. Soltar antes lo devuelve.
 *
 * ACCESIBLE SIN ARRASTRAR. Un lector de pantalla no puede hacer el gesto, asi
 * que el control declara la accion `activate`: tocar dos veces confirma.
 * Con movimiento reducido el pomo salta a su sitio sin muelles.
 *
 * @param props Etiqueta, accion y estado.
 * @returns El control.
 */
export function SwipeButton({
  label,
  onConfirm,
  disabled = false,
  busy = false,
}: SwipeButtonProps) {
  const theme = useTheme();
  const track = useSwipeTrack(onConfirm, busy);
  const isOff = disabled && !track.done;

  return (
    <GestureDetector gesture={track.gesture(isOff)}>
      <View
        {...swipeA11y(label, isOff, busy, track.complete)}
        onLayout={track.onLayout}
        style={[styles.track, { backgroundColor: theme.primary }, isOff ? styles.off : null]}
      >
        <SwipeFill x={track.x} travel={track.travel} />
        <SwipeLabel
          x={track.x}
          travel={track.travel}
          text={track.done ? SWIPE_TEXT.done : label}
          done={track.done}
        />
        <SwipeKnob x={track.x} done={track.done} />
      </View>
    </GestureDetector>
  );
}

/**
 * Propiedades de accesibilidad: un boton que se confirma con la accion
 * `activate` (tocar dos veces), sin necesidad de arrastrar.
 */
function swipeA11y(label: string, isOff: boolean, busy: boolean, complete: () => void) {
  return {
    accessible: true,
    accessibilityRole: 'button' as const,
    accessibilityLabel: label,
    accessibilityHint: SWIPE_TEXT.hint,
    accessibilityState: { disabled: isOff, busy },
    accessibilityActions: [{ name: 'activate', label }],
    onAccessibilityAction: () => (isOff ? undefined : complete()),
  };
}

/**
 * Estado del gesto: posicion del pomo, recorrido medido y fase.
 *
 * @param onConfirm Accion a ejecutar al confirmar.
 * @param busy Cierto mientras la accion confirmada sigue trabajando.
 * @returns Lo que necesita el control para pintarse y responder.
 */
function useSwipeTrack(onConfirm: () => void, busy: boolean) {
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(0);
  const travel = useSharedValue(0);
  const [done, setDone] = useState(false);
  const confirm = useLatest(onConfirm);

  const complete = () => {
    setDone(true);
    playHaptic('success');
    x.value = reduceMotion ? travel.value : withTiming(travel.value, timing(motion.micro));
    setTimeout(() => confirm.current(), swipe.doneHoldMs);
  };
  useResetAfterDone(done, busy, () => {
    setDone(false);
    x.value = reduceMotion ? 0 : withSpring(0, spring);
  });

  const gesture = (isOff: boolean) =>
    swipeGesture({ x, travel, isOff: isOff || done, reduceMotion, complete });
  const onLayout = (event: LayoutChangeEvent) => {
    travel.value = swipeTravel(event.nativeEvent.layout.width, control.knob, control.knobInset);
  };

  return { x, travel, done, complete, gesture, onLayout };
}

/** Referencia que siempre apunta al ultimo valor, para llamarlo desde un temporizador. */
function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
}

/**
 * Vuelve al estado inicial un rato despues de confirmar, cuando la accion ya no
 * trabaja. Si la pantalla sigue ahi —por ejemplo porque el envio fallo—, el
 * control queda listo para otro intento.
 */
function useResetAfterDone(done: boolean, busy: boolean, reset: () => void) {
  const latest = useLatest(reset);
  useEffect(() => {
    if (!done || busy) {
      return undefined;
    }
    const timer = setTimeout(() => latest.current(), swipe.doneHoldMs * 3);
    return () => clearTimeout(timer);
  }, [done, busy, latest]);
}

interface GestureInput {
  readonly x: SharedValue<number>;
  readonly travel: SharedValue<number>;
  readonly isOff: boolean;
  readonly reduceMotion: boolean;
  readonly complete: () => void;
}

function swipeGesture({ x, travel, isOff, reduceMotion, complete }: GestureInput) {
  const threshold = swipe.threshold;
  return Gesture.Pan()
    .enabled(!isOff)
    .activeOffsetX([-8, 8])
    .onUpdate((event) => {
      x.value = clampDrag(event.translationX, travel.value);
    })
    .onEnd(() => {
      if (isConfirmed(x.value, travel.value, threshold)) {
        runOnJS(complete)();
      } else {
        x.value = reduceMotion ? 0 : withSpring(0, spring);
      }
    });
}

function SwipeFill({
  x,
  travel,
}: {
  readonly x: SharedValue<number>;
  readonly travel: SharedValue<number>;
}) {
  const theme = useTheme();
  // Un relleno del ancho de la pista que se desplaza con el pomo: solo
  // transform y opacidad, nada de animar el ancho (§11).
  const style = useAnimatedStyle(() => ({
    opacity: x.value > 0 ? 1 : 0,
    transform: [{ translateX: x.value - travel.value }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.fill, { backgroundColor: theme.accent }, style]}
    />
  );
}

interface LabelProps {
  readonly x: SharedValue<number>;
  readonly travel: SharedValue<number>;
  readonly text: string;
  readonly done: boolean;
}

function SwipeLabel({ x, travel, text, done }: LabelProps) {
  const labelFade = swipe.labelFade;
  const theme = useTheme();
  const style = useAnimatedStyle(() => ({
    opacity: done ? 1 : labelOpacity(swipeProgress(x.value, travel.value), labelFade),
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.labelBox, style]}>
      <Text numberOfLines={1} style={[type.button, { color: theme.onPrimary }]}>
        {text}
      </Text>
    </Animated.View>
  );
}

function SwipeKnob({ x, done }: { readonly x: SharedValue<number>; readonly done: boolean }) {
  const theme = useTheme();
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.knob, { backgroundColor: theme.onPrimary }, style]}
    >
      <Icon name={done ? 'check' : 'arrow'} color={theme.primary} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: control.swipe,
    borderRadius: shape.swipe,
    borderCurve: 'continuous',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  off: { opacity: opacity.disabled },
  fill: {
    ...StyleSheet.absoluteFill,
    borderRadius: shape.swipe,
  },
  labelBox: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    // La etiqueta se centra en lo que queda a la derecha del pomo.
    paddingLeft: control.knob,
    paddingRight: control.knobInset,
  },
  knob: {
    position: 'absolute',
    left: control.knobInset,
    top: control.knobInset,
    width: control.knob,
    height: control.knob,
    borderRadius: shape.knob,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
