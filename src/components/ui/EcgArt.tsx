import { Canvas, Path, Rect, Skia, type SkPath } from '@shopify/react-native-skia';
import { useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/design/theme';
import { control, ecgArt, shape } from '@/design/tokens';
import { beatsFor, gridPath, stripPath, type EcgArtVariant } from '@/ecg/artPath';

interface EcgArtProps {
  readonly variant?: EcgArtVariant;
  /** Semilla: la misma hoja o el mismo estudio se dibujan siempre igual. */
  readonly seed?: number;
  /** Alto fijo; el ancho lo pone el contenedor. */
  readonly height: number;
  /** Cuadricula de 8 en vez de 6 y trazo mas grueso, para piezas grandes. */
  readonly large?: boolean;
  readonly radius?: number;
  /** Latidos; por defecto, los que caben en el ancho. */
  readonly beats?: number;
  readonly style?: StyleProp<ViewStyle>;
}

/**
 * Imagen precargada de un electrocardiograma: papel milimetrado y un trazado
 * limpio con la morfologia pedida.
 *
 * Sustituye a la foto del usuario en miniaturas y tarjetas. Es ilustracion, no
 * senal: queda fuera del arbol de accesibilidad.
 *
 * @param props Morfologia, semilla, alto y tamano de cuadricula.
 * @returns La imagen.
 */
export function EcgArt(props: EcgArtProps) {
  const { variant = 'normal', seed = 3, height, large = false, radius = shape.art } = props;
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View
      onLayout={onLayout}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { height, borderRadius: radius }, props.style]}
    >
      {width === 0 ? null : (
        <ArtCanvas
          width={width}
          height={height}
          variant={variant}
          seed={seed}
          large={large}
          beats={props.beats}
        />
      )}
    </View>
  );
}

interface CanvasProps {
  readonly width: number;
  readonly height: number;
  readonly variant: EcgArtVariant;
  readonly seed: number;
  readonly large: boolean;
  readonly beats?: number;
}

function ArtCanvas({ width, height, variant, seed, large, beats }: CanvasProps) {
  const theme = useTheme();
  const paths = useArtPaths(width, height, variant, seed, large, beats);

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Rect x={0} y={0} width={width} height={height} color={theme.art.paper} />
      <PaperGrid fine={paths.fine} bold={paths.bold} art={theme.art} />
      <Path
        path={paths.trace}
        style="stroke"
        color={theme.art.ink}
        strokeWidth={large ? ecgArt.inkBold : ecgArt.ink}
        strokeJoin="round"
        strokeCap="round"
      />
    </Canvas>
  );
}

interface PaperGridProps {
  readonly fine: ArtPath;
  readonly bold: ArtPath;
  /** Colores del tema, leidos fuera del lienzo. */
  readonly art: { readonly gridFine: string; readonly gridBold: string };
}

/**
 * Cuadricula fina y gruesa del papel.
 *
 * Se monta dentro de un `Canvas` de Skia, que tiene su propio reconciliador y no
 * ve los contextos de React: por eso no llama a `useTheme` y recibe los colores.
 */
export function PaperGrid({ fine, bold, art }: PaperGridProps) {
  return (
    <>
      <Path path={fine} style="stroke" color={art.gridFine} strokeWidth={ecgArt.fineStroke} />
      <Path path={bold} style="stroke" color={art.gridBold} strokeWidth={ecgArt.boldStroke} />
    </>
  );
}

export type ArtPath = SkPath;

/**
 * Convierte una ruta SVG en `SkPath`, con una ruta vacia si la cadena no vale.
 *
 * @param d Ruta SVG.
 * @returns La ruta de Skia.
 */
export function toSkPath(d: string): ArtPath {
  return Skia.Path.MakeFromSVGString(d) ?? Skia.Path.Make();
}

/** Las tres rutas, construidas una vez por tamano y morfologia (no en cada render). */
function useArtPaths(
  width: number,
  height: number,
  variant: EcgArtVariant,
  seed: number,
  large: boolean,
  beats?: number,
) {
  return useMemo(() => {
    const cell = large ? ecgArt.cellLarge : ecgArt.cell;
    const count = beats ?? beatsFor(width, variant);
    return {
      fine: toSkPath(gridPath(width, height, cell)),
      bold: toSkPath(gridPath(width, height, cell * ecgArt.boldEvery)),
      trace: toSkPath(
        stripPath(-8, height * 0.58, width + 16, height * 0.36, { variant, beats: count, seed }),
      ),
    };
  }, [width, height, variant, seed, large, beats]);
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', borderCurve: 'continuous', alignSelf: 'stretch' },
});

/**
 * Miniatura de lista: 64 × 46 con radio 10.
 *
 * @param variant Morfologia.
 * @param seed Semilla estable del estudio o la hoja.
 * @returns La miniatura.
 */
export function EcgThumb({
  variant = 'normal',
  seed = 3,
}: {
  readonly variant?: EcgArtVariant;
  readonly seed?: number;
}) {
  return (
    <EcgArt
      variant={variant}
      seed={seed}
      height={control.thumbHeight}
      radius={shape.thumb}
      beats={2}
      style={thumbStyles.thumb}
    />
  );
}

const thumbStyles = StyleSheet.create({
  thumb: { width: control.thumbWidth, alignSelf: 'auto' },
});
