import type { ReactNode } from 'react';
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
 * @param children La accion o acciones.
 * @param onHeight Recibe el alto de la barra al medirse.
 * @returns La barra.
 */
export function Foot({ children, onHeight }: FootProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const onLayout = (event: LayoutChangeEvent) => onHeight?.(event.nativeEvent.layout.height);

  return (
    <View
      pointerEvents="box-none"
      onLayout={onLayout}
      style={[styles.slot, glassShadow(theme.mode), { bottom: insets.bottom + layout.footInset }]}
    >
      <GlassChrome cornerRadius={shape.hero}>
        <View style={styles.content}>{children}</View>
      </GlassChrome>
    </View>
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
});
