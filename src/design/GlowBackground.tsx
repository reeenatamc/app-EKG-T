import {
  Canvas,
  Group,
  LinearGradient,
  RadialGradient,
  Rect,
  vec,
} from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';

import { glowGeometry } from '@/design/glow';
import { useTheme } from '@/design/theme';

interface GlowBackgroundProps {
  readonly width: number;
  readonly height: number;
}

/**
 * Fondo del rediseno: degradado vertical casi plano y UN brillo carmin arriba.
 *
 * Sustituye a la malla de manchas, que la autora descarto. Es la opcion
 * «brillo arriba» de la maqueta aprobada: el brillo es una elipse ancha y baja
 * centrada por encima del borde superior, de modo que solo asoma su mitad
 * inferior detras de la barra de notificaciones y el saludo.
 *
 * Skia no tiene degradados elipticos: se dibuja uno circular y se aplana con un
 * escalado vertical del grupo. Un solo lienzo por pantalla, fuera del arbol de
 * accesibilidad y sin tocar los toques: es decoracion.
 *
 * @param width Ancho del lienzo en puntos.
 * @param height Alto del lienzo en puntos.
 * @returns El lienzo del fondo.
 */
export function GlowBackground({ width, height }: GlowBackgroundProps) {
  const theme = useTheme();
  const glow = glowGeometry(width, theme.mode === 'dark' ? 'dark' : 'light');

  return (
    <Canvas
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, height)}
          colors={[theme.groundTop, theme.groundBottom]}
        />
      </Rect>
      <Group transform={[{ scaleY: glow.squash }]}>
        <Rect x={0} y={0} width={width} height={glow.rectHeight}>
          <RadialGradient
            c={vec(glow.cx, glow.cy)}
            r={glow.radius}
            colors={[theme.glow, theme.glowClear]}
          />
        </Rect>
      </Group>
    </Canvas>
  );
}
