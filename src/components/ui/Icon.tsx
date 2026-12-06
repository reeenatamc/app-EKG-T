import { LineIcon } from '@/components/icons/LineIcon';
import { UI_ICON_PATHS, UI_ICON_VIEWBOX, type UiIconName } from '@/components/icons/uiIcons';
import { control } from '@/design/tokens';

interface IconProps {
  readonly name: UiIconName;
  readonly color: string;
  readonly size?: number;
}

/**
 * Icono de linea del rediseno.
 *
 * @param name Icono de `uiIcons`.
 * @param color Color del trazo.
 * @param size Lado en puntos.
 * @returns El icono.
 */
export function Icon({ name, color, size = control.icon }: IconProps) {
  return (
    <LineIcon path={UI_ICON_PATHS[name]} color={color} viewBox={UI_ICON_VIEWBOX} side={size} />
  );
}
