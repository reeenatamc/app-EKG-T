import { Skia } from '@shopify/react-native-skia';

/**
 * Iconos de linea del rediseno, en una caja de 24 × 24.
 *
 * Los mismos trazos de la maqueta aprobada, para que la app y la maqueta
 * coincidan. Se construyen una vez al cargar el modulo, no en cada render.
 */
const PATHS = {
  back: 'M15 5l-7 7 7 7',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  chevron: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6 6 18',
  flash: 'M13 2 4 14h7l-1 8 9-12h-7z',
  gallery:
    'M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM3 16l5-5 4 4 3-3 6 6',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5',
  share: 'M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0',
  fingerprint:
    'M6.5 6.5A7.5 7.5 0 0 1 19.5 11v2M9 20.5c1-1.8 1.5-4 1.5-6.5a1.5 1.5 0 0 1 3 0c0 3-.6 5.5-1.6 7.5M7 17.5c.6-1.2.9-2.4.9-3.5a4.1 4.1 0 0 1 8.2 0c0 1.4-.1 2.7-.4 4',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  filter: 'M4 7h16M7 12h10M10 17h4',
  mark: 'M2 13h4l2-6 3 11 2.5-8 1.5 3H22',
  home: 'M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z',
  history:
    'M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM6 13h3l1.5-4 2.5 8 2-6 1 2H19',
  profile: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4',
  star: 'M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.1 6L12 16.6l-5.3 2.9 1.1-6L3.4 9.4l6-.7z',
} as const;

export type UiIconName = keyof typeof PATHS;

export const UI_ICON_VIEWBOX = 24;

export const UI_ICON_PATHS = Object.fromEntries(
  Object.entries(PATHS).map(([name, d]) => [name, Skia.Path.MakeFromSVGString(d)]),
) as Record<UiIconName, ReturnType<typeof Skia.Path.MakeFromSVGString>>;
