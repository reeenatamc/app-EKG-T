/**
 * Eleccion de la resolucion de captura.
 *
 * Modulo puro, sin React Native ni expo-camera, por el mismo motivo que
 * framing.ts: es una decision que se puede razonar y probar sin dispositivo.
 *
 * Por que existe este archivo. Sin fijar pictureSize, expo-camera captura al
 * tamano por defecto del dispositivo, que en Android rara vez es el maximo del
 * sensor. Para una foto cualquiera da igual; para esta no. La recuperacion de
 * la senal medida sobre este proyecto cae al 26% a resolucion insuficiente y
 * sube al 99% con la imagen a escala adecuada, y esa diferencia no la arregla
 * ningun modelo aguas abajo: o los milimetros de papel llegan con suficientes
 * pixeles, o la senal ya se perdio al disparar.
 */

import type { Size } from '@/camera/framing';

/** Formato que devuelve getAvailablePictureSizesAsync en Android: "4000x3000". */
const SIZE_PATTERN = /^(\d+)x(\d+)$/;

/**
 * Interpreta una resolucion con el formato que publica la camara.
 *
 * Devuelve null en lugar de lanzar porque iOS no siempre entrega pares
 * ancho-alto: puede devolver nombres de preajuste de AVCaptureSession. Un valor
 * que no se entiende no es un error, es un valor que este selector ignora.
 *
 * @param value Cadena publicada por la camara.
 * @returns El tamano en pixeles, o null si la cadena no es un par ancho-alto.
 */
export function parsePictureSize(value: string): Size | null {
  const match = SIZE_PATTERN.exec(value);
  if (match === null) {
    return null;
  }

  const width = Number(match[1]);
  const height = Number(match[2]);
  if (width === 0 || height === 0) {
    return null;
  }

  return { width, height };
}

/**
 * Techo de pixeles que se le pide a la camara.
 *
 * POR QUE EXISTE UN TECHO. Un sensor Quad-Bayer de 50 Mpx no trabaja a 50 Mpx:
 * junta los pixeles de cuatro en cuatro y entrega unos 12, que es lo que guarda
 * la propia camara del telefono. Los 50 Mpx son un modo aparte que hay que
 * pedir a proposito, y pedirlo a la vez que la vista previa en vivo cerraba la
 * aplicacion nada mas abrir la camara en un Redmi Note 12 Pro y en un Galaxy
 * S23 —los dos con ese tipo de sensor— mientras en el telefono de referencia
 * del proyecto, de 12 Mpx, no podia ocurrir: su lista no llega tan arriba.
 *
 * DE DONDE SALE EL NUMERO. Veinte millones deja pasar los modos agrupados de
 * cualquier sensor grande (12, 16, 20 Mpx) y descarta los de resolucion
 * completa (48 Mpx y mas), que son los que piden el modo especial.
 *
 * QUE NO CUESTA. El aviso de resolucion pide 8 pixeles por milimetro sobre 250
 * mm de papel, o sea unos 2000 pixeles de ancho en el recorte. Veinte millones
 * dan de sobra: un 12 Mpx son 4000 de ancho, el doble del minimo.
 */
export const MAX_CAPTURE_PIXELS = 20_000_000;

/** Una resolucion interpretada, junto a la cadena con la que se la pide. */
interface Candidate {
  readonly value: string;
  readonly area: number;
}

/**
 * Elige la mayor resolucion que no pase de `MAX_CAPTURE_PIXELS`.
 *
 * Se compara por area y no por ancho porque un sensor puede publicar tanto 4:3
 * como 16:9, y el 16:9 mas ancho suele tener menos pixeles totales: recorta
 * arriba y abajo en vez de anadir detalle. Lo que interesa aqui es cuantos
 * pixeles caen sobre cada milimetro de papel, y eso lo da el area.
 *
 * Si TODAS pasan del techo se devuelve la menor en lugar de null: null deja a
 * la camara en su tamano por defecto, que es la perdida de resolucion que este
 * modulo existe para evitar.
 *
 * La proporcion elegida no rompe el encuadre: computeCropRegion deriva la
 * transformacion del tamano real de la foto, que capturePhoto lee del resultado
 * y no de esta eleccion.
 *
 * @param available Resoluciones publicadas por la camara.
 * @returns La cadena original de la elegida, o null si ninguna es interpretable.
 */
export function selectLargestPictureSize(available: readonly string[]): string | null {
  const byArea = measurable(available).sort((first, second) => first.area - second.area);
  const withinBudget = byArea.filter((candidate) => candidate.area <= MAX_CAPTURE_PIXELS);
  const chosen = withinBudget.length > 0 ? withinBudget[withinBudget.length - 1] : byArea[0];

  return chosen?.value ?? null;
}

/**
 * Quedarse con las resoluciones que se entienden, ya medidas.
 *
 * Devuelve un array nuevo porque quien lo recibe lo ordena, y ordenar el que
 * llego de la camara seria modificar un argumento ajeno.
 *
 * @param available Resoluciones publicadas por la camara.
 * @returns Las interpretables, con su area en pixeles.
 */
function measurable(available: readonly string[]): Candidate[] {
  const candidates: Candidate[] = [];

  for (const value of available) {
    const size = parsePictureSize(value);
    if (size !== null) {
      candidates.push({ value, area: size.width * size.height });
    }
  }

  return candidates;
}
