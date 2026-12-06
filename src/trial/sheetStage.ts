import type { QueuedStudy } from '@/capture/study';
import type { TrialSheet } from '@/trial/trialApi';

/**
 * En que punto esta una hoja de la prueba, juntando lo que dice el servidor y
 * lo que hay en la cola de este telefono.
 *
 * - `pending`: aun no se fotografio.
 * - `retake`: el servidor no pudo leer la foto.
 * - `reshoot`: hay resultado, pero la foto no esta en este telefono (se
 *   reinstalo la app o se cambio de equipo) y no se puede abrir el detalle.
 * - `sending` / `sendFailed`: la foto sigue en la cola local.
 * - `analyzing`: el servidor la tiene y la esta analizando.
 * - `guess`: hay resultado; primero se pregunta que cree el estudiante.
 * - `rate`: ya respondio; falta ver el resultado y calificarlo.
 * - `done`: calificada.
 */
export type SheetStage =
  | 'pending'
  | 'retake'
  | 'reshoot'
  | 'sending'
  | 'sendFailed'
  | 'analyzing'
  | 'guess'
  | 'rate'
  | 'done';

/** Las cuatro secciones de «Mis hojas». */
export type SheetGroup = 'shoot' | 'answer' | 'progress' | 'done';

/**
 * Etapa de una hoja.
 *
 * @param sheet Hoja segun el servidor.
 * @param local Ultima captura de esa hoja en este telefono, si la hay.
 * @returns La etapa.
 */
export function sheetStage(sheet: TrialSheet, local: QueuedStudy | undefined): SheetStage {
  if (sheet.trustGiven) return 'done';
  if (local !== undefined && local.status !== 'uploaded' && sheet.studyId === null) {
    return local.status === 'failed' ? 'sendFailed' : 'sending';
  }
  if (sheet.status === 'ready') {
    if (local === undefined) return 'reshoot';
    return sheet.guessGiven === true ? 'rate' : 'guess';
  }
  if (sheet.status === 'failed') return 'retake';
  if (sheet.studyId !== null) return 'analyzing';
  return 'pending';
}

const GROUP: Record<SheetStage, SheetGroup> = {
  pending: 'shoot',
  retake: 'shoot',
  reshoot: 'shoot',
  sending: 'progress',
  sendFailed: 'progress',
  analyzing: 'progress',
  guess: 'answer',
  rate: 'answer',
  done: 'done',
};

/**
 * Seccion de «Mis hojas» en la que cae una etapa.
 *
 * @param stage Etapa de la hoja.
 * @returns La seccion.
 */
export function sheetGroup(stage: SheetStage): SheetGroup {
  return GROUP[stage];
}

/**
 * La captura mas reciente de una hoja en la cola local.
 *
 * @param studies Cola local.
 * @param sheet Numero de hoja.
 * @returns La captura, o nada.
 */
export function latestLocalFor(
  studies: readonly QueuedStudy[],
  sheet: number,
): QueuedStudy | undefined {
  return [...studies].reverse().find((study) => study.metadata.trial?.caseNumber === sheet);
}
