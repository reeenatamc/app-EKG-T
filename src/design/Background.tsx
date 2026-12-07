import { BlurTargetView } from 'expo-blur';
import { useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { GlowBackground } from '@/design/GlowBackground';
import { BlurTargetContext } from '@/design/blurTarget';
import { useTheme } from '@/design/theme';

/**
 * Objetivo del desenfoque. En Android el vidrio es un tinte sin desenfoque (ver
 * `Glass`), asi que no hace falta que `BlurTargetView` fotografie la pantalla
 * en cada fotograma: una vista normal ahorra ese trabajo y bateria.
 */
const Target = Platform.OS === 'android' ? View : BlurTargetView;

interface BackgroundProps {
  readonly children: ReactNode;
  /**
   * Vidrio flotante de la pantalla: barra de pestanas, pie de accion.
   *
   * Va en una prop propia y no dentro de children porque su sitio en el arbol es
   * lo que decide si desenfoca algo. Ver la explicacion de abajo.
   */
  readonly chrome?: ReactNode;
}

/**
 * Compone el fondo, el contenido y el vidrio flotante, y publica el objetivo de
 * desenfoque.
 *
 * EL FONDO ES UNO SOLO PARA TODA LA APLICACION: el degradado casi plano con el
 * brillo carmin de arriba (`GlowBackground`). Sustituye a la malla de manchas y
 * al lienzo plano de las pantallas de trabajo; la distincion entre pantallas de
 * entrada y de trabajo ya no existe, porque el brillo no compite con el
 * contenido como lo hacia la malla.
 *
 * EL CONTENIDO VA DENTRO DEL OBJETIVO DE DESENFOQUE, y el vidrio va encima de
 * ese objetivo, como hermano. Si el objetivo contuviera solo el fondo, el
 * vidrio desenfocaria un degradado casi plano y no se veria nada; con el
 * contenido dentro, al desplazar pasan tarjetas y texto por debajo de la barra
 * y el desenfoque tiene algo que ensenar. Ademas, el vidrio montado por encima
 * de este componente no recibiria objetivo y expo-blur caeria en silencio a
 * «sin desenfoque» (D-18).
 *
 * @param children El contenido, que pasa por debajo del vidrio.
 * @param chrome El vidrio flotante, que se monta encima del objetivo.
 * @returns La pantalla con su fondo compuesto.
 */
export function Background({ children, chrome }: BackgroundProps) {
  const theme = useTheme();
  const blurTarget = useRef<View>(null);
  const { layout, onLayout } = useViewLayout();

  return (
    <View style={[styles.root, { backgroundColor: theme.groundBottom }]} onLayout={onLayout}>
      <Target ref={blurTarget} style={styles.target}>
        <CanvasFill color={theme.groundBottom} />
        {layout.width === 0 ? null : <GlowBackground {...layout} />}
        {children}
      </Target>

      {chrome === undefined ? null : (
        <BlurTargetContext.Provider value={blurTarget}>{chrome}</BlurTargetContext.Provider>
      )}
    </View>
  );
}

/**
 * Tamano de una vista, para dimensionar el lienzo de Skia que la llena.
 *
 * @returns El tamano medido y el manejador que lo actualiza.
 */
function useViewLayout() {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout({ width, height });
  };

  return { layout, onLayout };
}

/**
 * Color del lienzo, pintado DENTRO del objetivo de desenfoque.
 *
 * ES UN HIJO Y NO UN `backgroundColor` DEL OBJETIVO, y esa distincion es la
 * diferencia entre que el vidrio desenfoque o no desenfoque nada.
 *
 * `ExpoBlurTargetView` no se fotografia a si mismo: en su constructor crea un
 * `BlurTarget` interno y REPARENTA ahi a todos sus hijos, y lo que la camara del
 * desenfoque dibuja es ese objetivo interno. Un `backgroundColor` puesto en el
 * componente se queda en el envoltorio de fuera, que nunca entra en la foto. Con
 * eso, las zonas sin contenido se fotografian transparentes y el vidrio acaba
 * ensenando solo el color con que Android limpia el fotograma: un gris neutro
 * que no esta en ninguna paleta y que no cambia por mucho que cambie el fondo.
 *
 * Medido en la barra de pestanas sobre lienzo hueso: #CBC9C7 con el color en el
 * envoltorio. Para descartar que fuera otra cosa se pinto el envoltorio de verde
 * puro y la barra siguio saliendo #CBC9C7, identica hasta el byte. Pintado aqui
 * dentro, esa misma prueba en verde dio #C3F8BF —predicho #BFFABB por la
 * aritmetica del tinte—, o sea que el desenfoque por fin ve lo que tiene debajo.
 *
 * @param color Color del lienzo, ya resuelto contra el tema.
 * @returns La capa 0, dentro del objetivo.
 */
function CanvasFill({ color }: { readonly color: string }) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: color }]} pointerEvents="none" />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // El objetivo ocupa la pantalla y aloja el contenido, asi que no puede ser
  // absoluteFill ni ignorar los toques como cuando solo contenia el fondo.
  target: { flex: 1 },
});
