import { ScreenHeader as HeaderRow, ScreenTitle } from '@/components/ui/ScreenHeader';

interface ScreenHeaderProps {
  readonly title: string;
  readonly eyebrow?: string;
  readonly onBack?: () => void;
  readonly subtitle?: string;
  /** Etiqueta de paso a la derecha de la fila de cabecera. */
  readonly label?: string;
}

/**
 * Cabecera completa: la fila con el boton de volver y el titular debajo.
 *
 * Atajo sobre `ui/ScreenHeader` para las pantallas que solo necesitan eso.
 *
 * @param props Titular, antetitulo, salida, linea de apoyo y etiqueta de paso.
 * @returns La cabecera.
 */
export function ScreenHeader({ title, eyebrow, onBack, subtitle, label }: ScreenHeaderProps) {
  return (
    <>
      {onBack === undefined && label === undefined ? null : (
        <HeaderRow onBack={onBack} label={label} />
      )}
      <ScreenTitle title={title} eyebrow={eyebrow} subtitle={subtitle} />
    </>
  );
}
