import { Canvas, Path, Rect } from '@shopify/react-native-skia';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { PaperGrid, toSkPath } from '@/components/ui/EcgArt';
import { useTheme } from '@/design/theme';
import { ecgArt, gap, inset, shape } from '@/design/tokens';
import { type } from '@/design/type';
import { gridPath, stripPath, type EcgArtVariant } from '@/ecg/artPath';

/** Disposicion 3 × 4 estandar, por filas. */
const LEADS = ['I', 'aVR', 'V1', 'V4', 'II', 'aVL', 'V2', 'V5', 'III', 'aVF', 'V3', 'V6'] as const;
const COLUMNS = 4;
/** Tres filas de derivaciones mas la tira de ritmo, con un respiro abajo. */
const ROWS = 4.1;
/** Derivaciones con el QRS negativo en un trazado normal. */
const INVERTED = new Set(['aVR', 'V1']);

interface TwelveLeadArtProps {
  readonly variant?: EcgArtVariant;
  readonly height: number;
}

/**
 * Hoja de doce derivaciones ilustrada: 3 × 4 y una tira de ritmo en II.
 *
 * Solo se usa cuando el estudio no tiene la senal digitalizada a mano; si la
 * tiene, el detalle ensena el trazado real, que es mejor.
 *
 * @param props Morfologia y alto.
 * @returns La hoja.
 */
export function TwelveLeadArt({ variant = 'normal', height }: TwelveLeadArtProps) {
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View
      onLayout={onLayout}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { height }]}
    >
      {width === 0 ? null : <Sheet width={width} height={height} variant={variant} />}
      {width === 0 ? null : <LeadLabels width={width} height={height} />}
    </View>
  );
}

interface SheetProps {
  readonly width: number;
  readonly height: number;
  readonly variant: EcgArtVariant;
}

function Sheet({ width, height, variant }: SheetProps) {
  const theme = useTheme();
  const paths = useMemo(() => sheetPaths(width, height, variant), [width, height, variant]);
  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Rect x={0} y={0} width={width} height={height} color={theme.art.paper} />
      <PaperGrid fine={paths.fine} bold={paths.bold} art={theme.art} />
      <Path
        path={paths.trace}
        style="stroke"
        color={theme.art.ink}
        strokeWidth={ecgArt.inkThin}
        strokeJoin="round"
      />
    </Canvas>
  );
}

/**
 * Las rutas de la hoja: cuadricula y las trece tiras.
 *
 * @returns Rutas de Skia.
 */
function sheetPaths(width: number, height: number, variant: EcgArtVariant) {
  const rowH = height / ROWS;
  const colW = width / COLUMNS;
  const leads = LEADS.map((lead, k) => {
    const c = k % COLUMNS;
    const r = Math.floor(k / COLUMNS);
    const amp = rowH * (lead.startsWith('V') ? 0.5 : 0.34);
    const options = { variant, beats: 2, invertQrs: INVERTED.has(lead), seed: k + 5 };
    return stripPath(c * colW + 2, rowH * (r + 0.62), colW - 4, amp, options);
  });
  const rhythm = stripPath(2, rowH * 3.62, width - 4, rowH * 0.34, { variant, beats: 8, seed: 11 });
  return {
    fine: toSkPath(gridPath(width, height, ecgArt.cell)),
    bold: toSkPath(gridPath(width, height, ecgArt.cell * ecgArt.boldEvery)),
    trace: toSkPath([...leads, rhythm].join(' ')),
  };
}

/** Etiquetas de las derivaciones, como texto real para que se lea nitido. */
function LeadLabels({ width, height }: { readonly width: number; readonly height: number }) {
  const theme = useTheme();
  const rowH = height / ROWS;
  const colW = width / COLUMNS;
  const labels = [
    ...LEADS.map((lead, k) => ({ lead, c: k % COLUMNS, r: Math.floor(k / COLUMNS) })),
    { lead: 'II', c: 0, r: 3 },
  ];
  return labels.map(({ lead, c, r }) => (
    <Text
      key={`${lead}-${r}`}
      style={[
        type.tab,
        styles.label,
        {
          left: c * colW + gap.xs + inset.hair,
          top: rowH * r + inset.hair,
          color: theme.art.label,
        },
      ]}
    >
      {lead}
    </Text>
  ));
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', borderRadius: shape.tile, borderCurve: 'continuous' },
  label: { position: 'absolute' },
});
