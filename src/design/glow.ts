import { glowShape } from '@/design/tokens';

/** Donde y como de grande se dibuja el brillo, en el espacio del grupo aplanado. */
export interface GlowGeometry {
  /** Escala vertical del grupo: convierte el circulo en la elipse. */
  readonly squash: number;
  readonly cx: number;
  /** Centro vertical, ya dividido por `squash` para que tras aplanar caiga en su sitio. */
  readonly cy: number;
  readonly radius: number;
  /** Alto del rectangulo que pinta el degradado, tambien en espacio aplanado. */
  readonly rectHeight: number;
}

/**
 * Calcula la elipse del brillo para un ancho de pantalla y un tema.
 *
 * Modulo puro para poder fijarlo con pruebas: un error de signo aqui manda el
 * brillo al centro de la pantalla y no se nota hasta verlo en un telefono.
 *
 * @param width Ancho de la pantalla en puntos.
 * @param mode Tema en curso; el brillo claro es algo mas grande.
 * @returns La geometria del brillo.
 */
export function glowGeometry(width: number, mode: 'light' | 'dark'): GlowGeometry {
  const ellipse = glowShape[mode];
  const scale = width / glowShape.refWidth;
  const squash = ellipse.ry / ellipse.rx;
  const radius = ellipse.rx * scale * glowShape.fade;
  const cy = (ellipse.top * scale) / squash;

  return { squash, cx: width / 2, cy, radius, rectHeight: Math.max(0, cy + radius) };
}
