import { StatGrid } from '@/components/ui/StatGrid';
import { MEASUREMENT_LABELS } from '@/constants/studyText';
import type { EcgMeasurements } from '@/ecg/EcgAnalysisService';

interface MeasurementListProps {
  readonly measurements: EcgMeasurements;
}

/**
 * Medidas del trazado en una cuadricula de tres columnas: la cifra grande con
 * su unidad en gris, y el nombre debajo.
 *
 * Es dato clinico: la tarjeta es la fuerte, casi opaca, para que las cifras se
 * lean nitidas sobre cualquier fondo.
 *
 * @param props Las medidas.
 * @returns La cuadricula.
 */
export function MeasurementList({ measurements }: MeasurementListProps) {
  return (
    <StatGrid
      size="measure"
      items={Object.entries(MEASUREMENT_LABELS).map(([key, copy]) => ({
        value: String(measurements[key as keyof EcgMeasurements]),
        unit: copy.unit,
        label: copy.label,
      }))}
    />
  );
}
