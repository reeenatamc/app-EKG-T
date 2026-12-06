import { Button } from '@/components/ui/Button';

interface AuthLinkProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  /** Gris y sin subrayar, para salidas secundarias como «Saltar». */
  readonly muted?: boolean;
}

/**
 * Enlace de texto de las pantallas de acceso: subrayado en tinta, o gris si es
 * una salida secundaria.
 *
 * @param props Etiqueta, accion y estado.
 * @returns El enlace.
 */
export function AuthLink({ label, onPress, disabled = false, muted = false }: AuthLinkProps) {
  return (
    <Button
      label={label}
      onPress={onPress}
      disabled={disabled}
      variant={muted ? 'quiet' : 'link'}
    />
  );
}
