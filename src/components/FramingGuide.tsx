import { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { Rect } from '@/camera/framing';
import { useReducedMotion } from '@/design/a11y';
import { timing } from '@/design/motion';
import { cameraChrome, motion, opacity, radius, scrim, size } from '@/design/tokens';

interface FramingGuideProps {
  readonly frame: Rect;
  /** Cierto cuando el telefono esta bastante paralelo al papel. */
  readonly isAligned: boolean;
}

/**
 * Guia visual de encuadre superpuesta a la vista previa.
 *
 * El velo puede ser translucido, pero la guia en si no: es un dato operativo,
 * no ambiente, asi que va en trazo solido y con el contraste fijo del tema
 * oscuro, independientemente del tema de la aplicacion. La pantalla de captura
 * es siempre oscura por un motivo optico, no estetico: ver CameraScreen.
 *
 * Oscurece el exterior del marco con cuatro bandas en lugar de una mascara:
 * React Native no recorta agujeros sin recurrir a una biblioteca de dibujo, y
 * cuatro vistas planas son mas baratas de componer.
 *
 * MOMENTO FIRMA. Al quedar alineado, la guia se afila durante los 200 ms de
 * motion.micro: gana grosor y luminancia. No cambia de tono, y el motivo esta
 * en size.frameBorderAligned. Se consigue superponiendo una segunda guia mas
 * gruesa cuya opacidad es lo unico que se anima, porque §11 no permite animar
 * propiedades de disposicion como borderWidth: obligarian a Yoga a recalcular
 * la disposicion en cada fotograma con la camara en vivo detras.
 *
 * LA INSTRUCCION YA NO VA AQUI. Iba escrita bajo el marco, en vertical, y con el
 * telefono de lado se leia torcida; ahora la escribe `CameraMessages`, que gira.
 *
 * No intercepta toques para que el obturador siga siendo pulsable.
 *
 * @param frame Marco de encuadre en coordenadas del contenedor.
 * @param isAligned Cierto cuando el encuadre esta alineado.
 * @returns La superposicion de encuadre.
 */
export function FramingGuide({ frame, isAligned }: FramingGuideProps) {
  const bands = computeDimmedBands(frame);
  const alignment = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const target = isAligned ? 1 : 0;
    // Con movimiento reducido se salta al estado final, no se acorta: §11.
    alignment.value = reduceMotion ? target : withTiming(target, timing(motion.micro));
  }, [alignment, isAligned, reduceMotion]);

  const alignedStyle = useAnimatedStyle(() => ({ opacity: alignment.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.dimmed, bands.top]} />
      <View style={[styles.dimmed, bands.bottom]} />
      <View style={[styles.dimmed, bands.left]} />
      <View style={[styles.dimmed, bands.right]} />

      <View style={[styles.frame, styles.searching, toFrameStyle(frame)]}>
        <CornerMarks width={size.frameBorder} />
      </View>
      <Animated.View style={[styles.frame, toFrameStyle(frame), alignedStyle]}>
        <CornerMarks width={size.frameBorderAligned} />
      </Animated.View>
    </View>
  );
}

/**
 * Calcula las cuatro bandas que oscurecen el area exterior al marco.
 */
const CORNERS = [
  { top: 0, left: 0, borderTopWidth: 1, borderLeftWidth: 1, borderTopLeftRadius: 1 },
  { top: 0, right: 0, borderTopWidth: 1, borderRightWidth: 1, borderTopRightRadius: 1 },
  { bottom: 0, left: 0, borderBottomWidth: 1, borderLeftWidth: 1, borderBottomLeftRadius: 1 },
  { bottom: 0, right: 0, borderBottomWidth: 1, borderRightWidth: 1, borderBottomRightRadius: 1 },
] as const;

/**
 * Las cuatro marcas finas de esquina del encuadre, en blanco.
 *
 * Sustituyen al marco entero: cuatro esquinas dicen donde va la hoja sin tapar
 * lo que hay dentro. Cada marca escala a su grosor los unos de `CORNERS`.
 *
 * @param width Grosor del trazo.
 * @returns Las marcas.
 */
function CornerMarks({ width }: { readonly width: number }) {
  return CORNERS.map((corner, k) => {
    const scaled = Object.fromEntries(
      Object.entries(corner).map(([key, value]) => [
        key,
        key.endsWith('Radius')
          ? radius.chip * value
          : key.endsWith('Width')
            ? width * value
            : value,
      ]),
    );
    return <View key={k} style={[styles.corner, scaled]} />;
  });
}

function computeDimmedBands(frame: Rect): Record<'top' | 'bottom' | 'left' | 'right', ViewStyle> {
  return {
    top: { top: 0, left: 0, right: 0, height: frame.y },
    bottom: { top: frame.y + frame.height, left: 0, right: 0, bottom: 0 },
    left: { top: frame.y, left: 0, width: frame.x, height: frame.height },
    right: { top: frame.y, left: frame.x + frame.width, right: 0, height: frame.height },
  };
}

function toFrameStyle(frame: Rect): ViewStyle {
  return { top: frame.y, left: frame.x, width: frame.width, height: frame.height };
}

const styles = StyleSheet.create({
  dimmed: { position: 'absolute', backgroundColor: scrim.soft },
  frame: { position: 'absolute' },
  searching: { opacity: opacity.guideIdle },
  corner: {
    position: 'absolute',
    width: cameraChrome.corner,
    height: cameraChrome.corner,
    borderColor: cameraChrome.ink,
  },
});
