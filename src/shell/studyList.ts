import type { QueuedStudy } from '@/capture/study';
import type { StudyState } from '@/capture/studyState';
import { isShownObservation } from '@/constants/labelsEs';
import type { EcgAnalysis, EcgObservation } from '@/ecg/EcgAnalysisService';

/**
 * Logica de las listas de estudios del inicio y el historial, sin React.
 *
 * Vive aparte porque decide que se ve y en que orden: un estudio filtrado de
 * mas o agrupado en el dia equivocado no rompe nada, solo desaparece.
 */

/** Filtro del historial: todos, solo los listos o solo los que siguen en marcha. */
export type HistoryFilter = 'all' | 'ready' | 'inProgress';

/** Grupo de fechas del historial. */
export type DayGroup = 'today' | 'week' | 'earlier';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_DAYS = 7;

/**
 * Si un estado entra en un filtro.
 *
 * Los fallidos solo salen en «Todos»: no estan listos ni siguen en marcha, y
 * esconderlos del todo haria que nadie los reintentara.
 *
 * @param state Estado del estudio.
 * @param filter Filtro elegido.
 * @returns Cierto si el estudio se ve con ese filtro.
 */
export function matchesFilter(state: StudyState, filter: HistoryFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'ready') return state === 'ready';
  return state === 'waiting' || state === 'sending' || state === 'analyzing';
}

/**
 * Grupo de fecha de una captura respecto a ahora, por dia del calendario local.
 *
 * @param capturedAt Fecha ISO de la captura.
 * @param now Momento de referencia.
 * @returns Hoy, esta semana (los seis dias anteriores) o antes.
 */
export function dayGroup(capturedAt: string, now: Date): DayGroup {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const at = new Date(capturedAt).getTime();
  if (at >= startOfToday) return 'today';
  if (at >= startOfToday - (WEEK_DAYS - 1) * DAY_MS) return 'week';
  return 'earlier';
}

/** Un grupo del historial con sus estudios, del mas reciente al mas antiguo. */
export interface StudyGroup<T> {
  readonly group: DayGroup;
  readonly items: readonly T[];
}

const GROUP_ORDER: readonly DayGroup[] = ['today', 'week', 'earlier'];

/**
 * Agrupa estudios por fecha en el orden Hoy, Esta semana, Antes.
 *
 * Dentro de cada grupo, el mas reciente primero. Los grupos vacios no salen.
 *
 * @param items Estudios, en cualquier orden.
 * @param now Momento de referencia.
 * @returns Los grupos no vacios.
 */
export function groupByDay<T extends Pick<QueuedStudy, 'metadata'>>(
  items: readonly T[],
  now: Date,
): readonly StudyGroup<T>[] {
  const sorted = [...items].sort((a, b) =>
    b.metadata.capturedAt.localeCompare(a.metadata.capturedAt),
  );
  return GROUP_ORDER.map((group) => ({
    group,
    items: sorted.filter((item) => dayGroup(item.metadata.capturedAt, now) === group),
  })).filter((entry) => entry.items.length > 0);
}

/**
 * La observacion que da nombre a un estudio listo en las listas.
 *
 * Primero las que superan el umbral del modelo y, entre ellas, la de mayor
 * puntuacion. Solo cuenta lo que la app ensena: las etiquetas ocultas no
 * pueden titular una fila.
 *
 * @param analysis Analisis del estudio, si se conoce.
 * @returns La observacion, o null si no esta listo o no hay ninguna.
 */
export function headlineObservation(analysis: EcgAnalysis | undefined): EcgObservation | null {
  if (analysis?.status !== 'ready') return null;
  const shown = analysis.observations.filter((item) => isShownObservation(item.label));
  const ranked = [...shown].sort(
    (a, b) =>
      Number(b.aboveThreshold === true) - Number(a.aboveThreshold === true) ||
      b.confidence - a.confidence,
  );
  return ranked[0] ?? null;
}

/**
 * Semilla estable de la imagen precargada de un estudio, a partir de su id.
 *
 * La misma fila dibuja siempre la misma hoja, y dos filas seguidas casi nunca
 * la misma.
 *
 * @param id Identificador local del estudio.
 * @returns Un entero positivo.
 */
export function artSeed(id: string): number {
  let hash = 7;
  for (let k = 0; k < id.length; k += 1) {
    hash = (hash * 31 + id.charCodeAt(k)) % 100_003;
  }
  return hash + 1;
}
