import { Canvas, LinearGradient, Rect, vec } from '@shopify/react-native-skia';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { glassShadow } from '@/design/elevation';
import { GlassChrome } from '@/design/Glass';
import { useTheme } from '@/design/theme';
import { gap, layout, shape } from '@/design/tokens';

interface FootProps {
  readonly children: ReactNode;
  /** Avisa del alto medido, para que el contenido deje sitio debajo. */
  readonly onHeight?: (height: number) => void;
}

/**
 * Barra de accion inferior: vidrio flotante con la accion principal.
 *
 * Es vidrio de verdad (BlurView, o Liquid Glass en iOS 26): se monta como
 * chrome de `Background`, encima del objetivo de desenfoque, y el contenido
 * pasa por debajo al desplazar. Respeta la barra de gestos del sistema.
 *
 * Debajo lleva un velo del color del fondo que sube hasta media barra: sin el,
 * el contenido que se desplaza asomaba entre la barra y los botones del
 * sistema.
 *
 * @param children La accion o acciones.
 * @param onHeight Recibe el alto de la barra al medirse.
 * @returns La barra.
 */
export function Foot({ children, onHeight }: FootProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const [height, setHeight] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => {
    setHeight(event.nativeEvent.layout.height);
    onHeight?.(event.nativeEvent.layout.height);
  };
  const veil = insets.bottom + layout.footInset + height / 2;

  return (
    <>
      <FootVeil height={veil} color={theme.groundBottom} />
      <View
        pointerEvents="box-none"
        onLayout={onLayout}
        style={[styles.slot, glassShadow(theme.mode), { bottom: insets.bottom + layout.footInset }]}
      >
        <GlassChrome cornerRadius={shape.hero}>
          <View style={styles.content}>{children}</View>
        </GlassChrome>
      </View>
    </>
  );
}

/**
 * Velo inferior: transparente arriba y del color del fondo abajo.
 *
 * @param height Alto del velo, desde el borde inferior de la pantalla.
 * @param color Color del fondo en la parte de abajo (hex de seis cifras).
 * @returns El velo, o nada mientras no se haya medido la barra.
 */
export function FootVeil({ height, color }: { readonly height: number; readonly color: string }) {
  if (height <= 0) {
    return null;
  }
  const solidFrom = Math.min(0.7, gap.lg / height + 0.35);
  return (
    <Canvas pointerEvents="none" style={[styles.veil, { height }]}>
      <Rect x={0} y={0} width={4096} height={height}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, height)}
          positions={[0, solidFrom, 1]}
          colors={[`${color}00`, color, color]}
        />
      </Rect>
    </Canvas>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    left: layout.footInset,
    right: layout.footInset,
    borderRadius: shape.hero,
  },
  content: { padding: gap.md, gap: gap.sm },
  veil: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
