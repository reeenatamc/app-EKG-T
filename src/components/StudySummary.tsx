import type { StudyCounts } from '@/capture/studyState';
import { StatGrid } from '@/components/ui/StatGrid';
import { HOME_TEXT } from '@/constants/shellText';

interface StudySummaryProps {
  readonly counts: StudyCounts;
}

/**
 * Resumen del inicio: listos, en curso y con error en una fila de tres cifras.
 *
 * El acceso al historial va en el enlace de la cabecera de la seccion, no en
 * cada cifra: tres botones que llevan al mismo sitio son tres paradas de mas
 * para quien navega con lector de pantalla.
 *
 * @param props Recuento por estado.
 * @returns La fila.
 */
export function StudySummary({ counts }: StudySummaryProps) {
  return (
    <StatGrid
      items={[
        { value: String(counts.ready), label: HOME_TEXT.summaryReady },
        { value: String(counts.inProgress), label: HOME_TEXT.summaryInProgress },
        { value: String(counts.failed), label: HOME_TEXT.summaryFailed },
      ]}
    />
  );
}
