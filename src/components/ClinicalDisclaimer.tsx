import { Note } from '@/components/ui/SectionHeader';
import { CLINICAL_NOTICE } from '@/constants/studyText';

/**
 * Aviso clinico: una linea pequena en gris al final de la pantalla.
 *
 * Nunca una caja tenida. Una caja de color arriba se lee como alarma y empuja
 * el contenido; el aviso tiene que estar, pero como nota al pie.
 *
 * @returns La linea.
 */
export function ClinicalDisclaimer() {
  return <Note text={CLINICAL_NOTICE.body} />;
}
