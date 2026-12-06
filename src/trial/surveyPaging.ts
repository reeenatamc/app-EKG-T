/**
 * Paginacion del cuestionario final: una pregunta por pantalla.
 *
 * Modulo puro. Las respuestas siguen guardandose en dos listas, SUS y confianza,
 * igual que cuando todo iba en una sola pantalla: el envio no cambia.
 */

/** Una pagina del cuestionario. */
export type SurveyPage =
  | { readonly kind: 'sus'; readonly index: number; readonly number: number }
  | { readonly kind: 'trust'; readonly index: number; readonly number: number }
  | { readonly kind: 'comment' };

/**
 * Las paginas en orden: las preguntas SUS, las de confianza y el comentario.
 *
 * @param susCount Preguntas SUS.
 * @param trustCount Preguntas de confianza.
 * @returns Las paginas.
 */
export function surveyPages(susCount: number, trustCount: number): SurveyPage[] {
  const sus = Array.from({ length: susCount }, (_, index) => ({
    kind: 'sus' as const,
    index,
    number: index + 1,
  }));
  const trust = Array.from({ length: trustCount }, (_, index) => ({
    kind: 'trust' as const,
    index,
    number: susCount + index + 1,
  }));
  return [...sus, ...trust, { kind: 'comment' }];
}

/**
 * Numeros (desde 1) de las preguntas sin responder, en orden.
 *
 * @param sus Respuestas SUS; null si falta.
 * @param trust Respuestas de confianza; null si falta.
 * @returns Los numeros que faltan.
 */
export function missingQuestions(
  sus: readonly (number | null)[],
  trust: readonly (number | null)[],
): number[] {
  return [...sus, ...trust].flatMap((value, i) => (value === null ? [i + 1] : []));
}

/**
 * Respuesta guardada para una pagina, o null si aun no se contesto.
 *
 * @param page Pagina.
 * @param sus Respuestas SUS.
 * @param trust Respuestas de confianza.
 * @returns La respuesta.
 */
export function answerFor(
  page: SurveyPage,
  sus: readonly (number | null)[],
  trust: readonly (number | null)[],
): number | null {
  if (page.kind === 'comment') return null;
  return (page.kind === 'sus' ? sus : trust)[page.index] ?? null;
}

/**
 * Copia de las respuestas con la de una pagina cambiada.
 *
 * @param answers Lista de la familia de la pagina.
 * @param index Posicion dentro de la lista.
 * @param value Respuesta nueva.
 * @returns La lista nueva.
 */
export function withAnswer(
  answers: readonly (number | null)[],
  index: number,
  value: number,
): (number | null)[] {
  return answers.map((previous, i) => (i === index ? value : previous));
}
