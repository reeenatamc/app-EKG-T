/**
 * Textos de las piezas de interfaz compartidas.
 *
 * Las pantallas no escriben texto suelto: lo toman de los modulos de `constants`.
 */

/** Boton de deslizar para confirmar. */
export const SWIPE_TEXT = {
  done: 'Listo',
  hint: 'Desliza hacia la derecha para confirmar. Con lector de pantalla, toca dos veces.',
} as const;

/** Enlaces y etiquetas genericas. */
export const UI_TEXT = {
  seeAll: 'Ver todo',
  back: 'Volver',
  selected: 'elegida',
  starsOf: (n: number) => `${n} de 5`,
} as const;

/** Campos de formulario. */
export const FORM_TEXT = {
  showPassword: 'Mostrar la contraseña',
  hidePassword: 'Ocultar la contraseña',
} as const;
