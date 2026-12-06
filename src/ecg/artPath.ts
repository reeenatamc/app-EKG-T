/**
 * Trazados de las imagenes precargadas de electrocardiograma.
 *
 * NO SON SENAL. Son ilustracion para miniaturas: las hojas de la prueba y los
 * estudios se veian con la foto del usuario, que en tamano de miniatura queda
 * fea y no dice nada. Esto dibuja un latido limpio con la morfologia del
 * diagnostico (o uno normal si no se sabe) sobre papel milimetrado. El trazado
 * real digitalizado, cuando existe, se sigue mostrando en el detalle.
 *
 * Modulo puro: genera cadenas de ruta SVG que Skia convierte en `SkPath`. Es
 * determinista por semilla, para que la misma hoja se vea siempre igual.
 */

/** Morfologias disponibles. */
export type EcgArtVariant = 'normal' | 'afib' | 'wide' | 'invertedT' | 'brady';

export interface StripOptions {
  readonly variant: EcgArtVariant;
  /** Latidos que caben en el ancho. */
  readonly beats: number;
  /** Invierte el QRS, como en aVR o V1. */
  readonly invertQrs?: boolean;
  readonly seed: number;
}

/**
 * Generador pseudoaleatorio con semilla, el mismo de la maqueta aprobada.
 *
 * @param seed Semilla entera.
 * @returns Funcion que devuelve numeros en [0, 1).
 */
export function seededRandom(seed: number): () => number {
  let state = Math.abs(Math.trunc(seed)) % 233280;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

const n = (value: number): string => String(Math.round(value * 100) / 100);

/** Onda P: una pequena joroba, o nada en fibrilacion (solo ondulacion de la linea). */
function pWave(
  start: number,
  base: number,
  step: number,
  amp: number,
  afib: boolean,
  r: () => number,
) {
  if (afib) {
    const wobble = () => n(base + (r() - 0.5) * amp * 0.06);
    return ` L${n(start + step * 0.3)} ${wobble()} L${n(start + step * 0.34)} ${wobble()}`;
  }
  return ` L${n(start + step * 0.18)} ${n(base)} Q${n(start + step * 0.24)} ${n(base - amp * 0.14)} ${n(start + step * 0.3)} ${n(base)}`;
}

/** Complejo QRS: estrecho, o ensanchado en un bloqueo de rama. */
function qrs(
  start: number,
  base: number,
  step: number,
  amp: number,
  invert: boolean,
  wide: boolean,
) {
  const q = invert ? -1 : 1;
  const k = wide ? 1.8 : 1;
  return (
    ` L${n(start + step * 0.38)} ${n(base)}` +
    ` L${n(start + step * 0.4)} ${n(base + amp * 0.12 * q)}` +
    ` L${n(start + step * 0.44)} ${n(base - amp * q)}` +
    ` L${n(start + step * (0.44 + 0.04 * k))} ${n(base + amp * 0.32 * q)}` +
    ` L${n(start + step * (0.5 + 0.02 * k))} ${n(base)}`
  );
}

/** Onda T: hacia arriba, o invertida en la alteracion de la repolarizacion. */
function tWave(
  start: number,
  end: number,
  base: number,
  step: number,
  amp: number,
  inverted: boolean,
) {
  const t = inverted ? -1 : 1;
  return (
    ` L${n(start + step * 0.62)} ${n(base)}` +
    ` Q${n(start + step * 0.72)} ${n(base - amp * 0.3 * t)} ${n(start + step * 0.82)} ${n(base)}` +
    ` L${n(end)} ${n(base)}`
  );
}

/**
 * Una tira de latidos.
 *
 * En fibrilacion los intervalos RR son irregulares y no hay onda P. La
 * irregularidad sale de la semilla, asi que la misma tira se repite igual.
 *
 * @param x Inicio horizontal.
 * @param y Linea de base.
 * @param width Ancho de la tira.
 * @param amp Altura del QRS.
 * @param options Morfologia, latidos y semilla.
 * @returns La ruta SVG.
 */
export function stripPath(
  x: number,
  y: number,
  width: number,
  amp: number,
  options: StripOptions,
): string {
  const r = seededRandom(options.seed);
  const afib = options.variant === 'afib';
  const weights = Array.from({ length: Math.max(1, options.beats) }, () =>
    afib ? 0.55 + r() * 0.9 : 1,
  );
  const total = weights.reduce((sum, w) => sum + w, 0);
  let cursor = x;
  let d = `M${n(x)} ${n(y)}`;

  for (const weight of weights) {
    const step = (width * weight) / total;
    const start = cursor + (afib ? step * (r() - 0.5) * 0.25 : 0);
    d += pWave(start, y, step, amp, afib, r);
    d += qrs(start, y, step, amp, options.invertQrs === true, options.variant === 'wide');
    d += tWave(start, cursor + step, y, step, amp, options.variant === 'invertedT');
    cursor += step;
  }
  return d;
}

/**
 * Latidos que caben en un ancho: uno cada ~70 puntos, la mitad en bradicardia.
 *
 * @param width Ancho del dibujo.
 * @param variant Morfologia.
 * @returns Numero de latidos, al menos dos.
 */
export function beatsFor(width: number, variant: EcgArtVariant): number {
  const spacing = variant === 'brady' ? 120 : 70;
  return Math.max(2, Math.round(width / spacing));
}

/**
 * Cuadricula del papel: lineas verticales y horizontales cada `cell` puntos.
 *
 * @param width Ancho.
 * @param height Alto.
 * @param cell Paso entre lineas.
 * @returns La ruta SVG de todas las lineas.
 */
export function gridPath(width: number, height: number, cell: number): string {
  if (cell <= 0) {
    return '';
  }
  let d = '';
  for (let x = cell; x < width; x += cell) d += `M${n(x)} 0V${n(height)}`;
  for (let y = cell; y < height; y += cell) d += `M0 ${n(y)}H${n(width)}`;
  return d;
}

/**
 * Elige la morfologia a partir de un diagnostico en texto.
 *
 * Reconoce las etiquetas de la app y las de los conjuntos publicos (en espanol
 * o en ingles); si no reconoce nada, el latido normal.
 *
 * @param label Diagnostico o titulo del estudio.
 * @returns La morfologia.
 */
export function variantForLabel(label: string | null | undefined): EcgArtVariant {
  const text = (label ?? '').toLowerCase();
  if (/fibril|afib|\baf\b/.test(text)) return 'afib';
  if (/bloqueo|block|rama|bundle|bbb/.test(text)) return 'wide';
  if (/bradi|brady/.test(text)) return 'brady';
  if (/onda t|t wave|isquem|ischem|infarto|infarct|\bmi\b/.test(text)) return 'invertedT';
  return 'normal';
}

const SHEET_VARIANTS: readonly EcgArtVariant[] = ['normal', 'afib', 'wide', 'invertedT', 'brady'];

/**
 * Morfologia de una hoja de la prueba por su numero, cuando no se sabe el
 * diagnostico. Es estable: la hoja 5 se ve siempre igual.
 *
 * @param sheet Numero de hoja.
 * @returns La morfologia.
 */
export function variantForSheet(sheet: number): EcgArtVariant {
  const index = Math.abs(Math.trunc(sheet)) % SHEET_VARIANTS.length;
  return SHEET_VARIANTS[index] ?? 'normal';
}
