import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { ecgArt, paperDark, paperLight, ui } from '@/design/tokens';
import { useSettings, type ThemeMode } from '@/state/settings';

export interface Theme {
  readonly mode: ThemeMode;
  /** Lienzo de la capa 0. Nunca blanco ni negro puros. */
  readonly canvas: string;
  /**
   * Lienzo de las pantallas sin atmosfera (D-20).
   *
   * En claro es hueso puro, porque un lienzo plano no sostiene ninguna malla y no
   * tiene por que estar en sombra. En oscuro coincide con `canvas`.
   */
  readonly canvasFlat: string;
  /** Superficie opaca. Toda cifra clinica se apoya aqui, jamas en vidrio. */
  readonly surface: string;
  /** Color del trazado digitalizado. Se invierte con el tema. */
  readonly ink: string;
  /**
   * Filo de una superficie opaca.
   *
   * Existe porque sin el la forma de una tarjeta la dibujaba el fondo: el par
   * lienzo/superficie medido daba 1.04:1 en claro. Toda superficie opaca lleva
   * un pelo de este color.
   */
  readonly edge: string;
  readonly textHigh: string;
  readonly textLow: string;
  readonly gridFine: string;
  /** Retícula gruesa y filos de apoyo. No es acento de marca. */
  readonly gridBold: string;
  /**
   * Color del latido difuso de la capa 2.
   *
   * Se invierte con el tema: sombra sobre hueso, resplandor sobre noche. Antes
   * usaba los mismos tres colores que los blobs que tiene detras, asi que el
   * elemento firma del sistema estaba pintado del color de su propio fondo.
   */
  readonly bloom: string;

  // --- Rediseno «vidrio v6». Valores de `ui` y `ecgArt` en tokens.ts. ---

  /** Extremos del degradado vertical del fondo. */
  readonly groundTop: string;
  readonly groundBottom: string;
  /** Resplandor carmin de arriba al centro, y su version transparente. */
  readonly glow: string;
  readonly glowClear: string;
  /** Gris de lo inactivo: anillo de radio, pista de interruptor, estrella vacia. */
  readonly mute: string;
  /** Separador entre filas y pista de barras. */
  readonly line: string;
  /** Filo de una superficie de vidrio. */
  readonly hairline: string;
  /** Vidrio de tarjeta y vidrio de lo que se toca. */
  readonly glass: string;
  readonly glassStrong: string;
  /** Caidas opacas del vidrio con la transparencia reducida. */
  readonly solid: string;
  readonly solidStrong: string;
  /** Relleno de la accion principal y su tinta. */
  readonly primary: string;
  readonly onPrimary: string;
  /** Carmin de detalle. Nunca rellena un boton. */
  readonly accent: string;
  readonly accentSoft: string;
  /** Estado «listo». Siempre acompanado de su texto. */
  readonly ok: string;
  /** Pomo del interruptor y del deslizador. */
  readonly knob: string;
  /** Color de sombra de las superficies de vidrio; en oscuro no hay sombra. */
  readonly shadow: string;
  /** Hoja de las imagenes precargadas de electrocardiograma. */
  readonly art: {
    readonly paper: string;
    readonly gridFine: string;
    readonly gridBold: string;
    readonly ink: string;
    readonly label: string;
  };
}

const ThemeContext = createContext<Theme | null>(null);

function buildTheme(mode: ThemeMode): Theme {
  const palette = mode === 'dark' ? paperDark : paperLight;
  const kit = mode === 'dark' ? ui.dark : ui.light;

  // El lienzo, la superficie, el filo, el texto, la tinta y la retícula salen
  // ya de la paleta del rediseno, asi que todo lo que los consumia cambia sin
  // tocarlo. En oscuro eso quita el tinte ciruela de todo el trazado.
  return {
    mode,
    canvas: kit.groundBottom,
    canvasFlat: kit.groundBottom,
    surface: kit.solid,
    edge: kit.line,
    ...kit,
    ...opaqueGlassOnAndroid(kit),
    art: mode === 'dark' ? ecgArt.dark : ecgArt.light,
    bloom: palette.bloom,
  };
}

/**
 * En Android las superficies de vidrio son opacas.
 *
 * Android no desenfoca bien (expo-blur dibuja la captura desplazada) y la sombra
 * de `elevation` se ve A TRAVES de un relleno translucido: en el telefono
 * salian rectangulos claros detras del texto de cada tarjeta. Con el relleno
 * opaco del mismo tono la tarjeta queda limpia y la sombra solo asoma por fuera.
 *
 * @param kit Colores del modo.
 * @returns Los rellenos de vidrio a sustituir, o nada fuera de Android.
 */
function opaqueGlassOnAndroid(kit: { readonly solid: string; readonly solidStrong: string }) {
  if (Platform.OS !== 'android') {
    return {};
  }
  return { glass: kit.solid, glassStrong: kit.solidStrong };
}

interface ThemeProviderProps {
  readonly children: ReactNode;
}

/**
 * Provee el tema resuelto a todo el arbol.
 *
 * Cambiar de tema no remonta nada: solo cambia el valor del contexto, asi que
 * el estado de las pantallas y las capturas en curso sobreviven al cambio.
 *
 * @param children Arbol que consume el tema.
 * @returns El proveedor de tema.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const preference = useSettings((state) => state.mode);
  const systemScheme = useColorScheme();
  const mode: ThemeMode = preference ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const theme = useMemo(() => buildTheme(mode), [mode]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/**
 * Devuelve el tema activo.
 *
 * @returns El tema resuelto para el modo actual.
 * @throws {Error} Si se invoca fuera de ThemeProvider.
 */
export function useTheme(): Theme {
  const theme = useContext(ThemeContext);

  if (theme === null) {
    throw new Error('useTheme requiere que el arbol este envuelto en ThemeProvider.');
  }

  return theme;
}
