/**
 * Aritmetica del boton de deslizar para confirmar.
 *
 * Modulo puro: el umbral y el desvanecido se fijan con pruebas en vez de a ojo
 * sobre un telefono. Cada funcion lleva la directiva `worklet` porque el gesto
 * las llama desde el hilo de interfaz.
 *
 * Los valores de los tokens se pasan como argumento: un worklet no ve las
 * importaciones del modulo, solo lo que captura el componente que lo llama.
 */

/**
 * Recorrido util del pomo: el ancho de la pista menos el pomo y sus dos margenes.
 *
 * @param trackWidth Ancho de la pista en puntos.
 * @param knob Lado del pomo.
 * @param inset Margen del pomo a cada lado.
 * @returns El recorrido, nunca negativo.
 */
export function swipeTravel(trackWidth: number, knob: number, inset: number): number {
  'worklet';
  return Math.max(0, trackWidth - knob - inset * 2);
}

/**
 * Posicion del pomo para un arrastre: ni hacia atras ni mas alla del final.
 *
 * @param dx Desplazamiento del dedo.
 * @param travel Recorrido util.
 * @returns La posicion acotada.
 */
export function clampDrag(dx: number, travel: number): number {
  'worklet';
  return Math.min(travel, Math.max(0, dx));
}

/**
 * Fraccion recorrida, de 0 a 1.
 *
 * @param x Posicion del pomo.
 * @param travel Recorrido util.
 * @returns La fraccion; 0 si aun no hay recorrido medido.
 */
export function swipeProgress(x: number, travel: number): number {
  'worklet';
  if (travel <= 0) {
    return 0;
  }
  return clampDrag(x, travel) / travel;
}

/**
 * Cierto si soltar en esa posicion confirma la accion.
 *
 * @param x Posicion del pomo al soltar.
 * @param travel Recorrido util.
 * @param threshold Fraccion que confirma.
 * @returns Cierto si confirma.
 */
export function isConfirmed(x: number, travel: number, threshold: number): boolean {
  'worklet';
  return travel > 0 && swipeProgress(x, travel) >= threshold;
}

/**
 * Opacidad de la etiqueta: se apaga mientras el pomo avanza.
 *
 * @param progress Fraccion recorrida.
 * @param fadeAt Fraccion a la que ya no se ve.
 * @returns Opacidad de 0 a 1.
 */
export function labelOpacity(progress: number, fadeAt: number): number {
  'worklet';
  return Math.max(0, 1 - progress / fadeAt);
}
