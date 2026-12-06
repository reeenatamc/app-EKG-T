import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';

/** Una familia compartida; los roles conservan la jerarquía de la información. */
export const font = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const;
export const type = {
  display: {
    fontFamily: font.semibold,
    fontSize: 44,
    lineHeight: 42,
    letterSpacing: -1.3,
  },
  headline: {
    fontFamily: font.semibold,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.8,
  },
  section: { fontFamily: font.semibold, fontSize: 18, lineHeight: 24 },
  h1: { fontFamily: font.medium, fontSize: 24, lineHeight: 30 },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
  /** Etiquetas auxiliares, con la misma familia que el resto de la interfaz. */
  eyebrow: {
    fontFamily: font.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  vital: {
    fontFamily: font.semibold,
    fontSize: 64,
    lineHeight: 64,
    letterSpacing: -1,
  },
  data: { fontFamily: font.regular, fontSize: 15, lineHeight: 20 },
  /** Recuentos administrativos del inicio, no mediciones clínicas. */
  figure: {
    fontFamily: font.semibold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
  },

  // --- Escala del rediseno «vidrio v6». letterSpacing en puntos: em × tamano. ---

  /** Titular de pantalla: 30/36, −0,025 em. */
  title: { fontFamily: font.semibold, fontSize: 30, lineHeight: 36, letterSpacing: -0.75 },
  /** Saludo de dos lineas del inicio y de «Mis hojas»: 28/34. */
  greeting: { fontFamily: font.medium, fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },
  /** Cabecera de seccion con su enlace «Ver todo» a la derecha. */
  sectionTitle: { fontFamily: font.semibold, fontSize: 17, lineHeight: 22, letterSpacing: -0.17 },
  /** Titulo de tarjeta, como «Nuevo electrocardiograma». */
  cardTitle: { fontFamily: font.semibold, fontSize: 18, lineHeight: 24 },
  /** Cuerpo de la interfaz: 15/22. */
  text: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  /** Cuerpo con peso: titulo de una fila, opcion elegible. */
  textStrong: { fontFamily: font.medium, fontSize: 15, lineHeight: 20 },
  /** Texto pequeno: fechas, pistas, notas al pie. 13/18. */
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
  /** Etiqueta de campo o de grupo, sobre el control. */
  label: { fontFamily: font.medium, fontSize: 13, lineHeight: 18 },
  /** Etiqueta de boton. */
  button: { fontFamily: font.semibold, fontSize: 16, lineHeight: 20 },
  /** Etiqueta de la barra de pestanas. */
  tab: { fontFamily: font.medium, fontSize: 11, lineHeight: 14 },
  /** Cifra grande del resultado de una hoja. */
  bigNumber: { fontFamily: font.semibold, fontSize: 54, lineHeight: 58, letterSpacing: -2.4 },
  /** Recuento del resumen del inicio. */
  stat: { fontFamily: font.semibold, fontSize: 26, lineHeight: 30, letterSpacing: -0.78 },
  /** Valor de una medida del estudio. */
  measure: { fontFamily: font.semibold, fontSize: 19, lineHeight: 24, letterSpacing: -0.38 },
  /** Pregunta del cuestionario, una por pantalla. */
  question: { fontFamily: font.medium, fontSize: 25, lineHeight: 33, letterSpacing: -0.38 },
  /** Digito del codigo de verificacion y de la escala de 1 a 5. */
  digit: { fontFamily: font.semibold, fontSize: 24, lineHeight: 30 },
} as const;

/**
 * Carga las fuentes de la aplicacion.
 *
 * No libera el splash: de eso se ocupa useAppReady, que ademas espera a que las
 * preferencias esten hidratadas. Soltarlo aqui pintaria un fotograma con el
 * tema por defecto antes de saber cual quiere el usuario.
 *
 * Si la carga falla se continua igualmente con las fuentes del sistema: una
 * aplicacion clinica atascada en el splash por un problema tipografico seria
 * peor fallo que una tipografia distinta.
 *
 * @returns Cierto cuando las fuentes estan disponibles.
 */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    if (error !== null) {
      console.warn('[type] las fuentes no cargaron; se usan las del sistema', error);
    }
  }, [error]);

  return loaded || error !== null;
}
