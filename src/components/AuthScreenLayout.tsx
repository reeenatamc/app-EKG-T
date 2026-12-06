import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/ScreenHeader';
import { Screen } from '@/components/ui/Screen';
import { gap } from '@/design/tokens';

interface AuthScreenLayoutProps {
  readonly title: string;
  readonly children: ReactNode;
  readonly eyebrow?: string;
  readonly subtitle?: string;
  /** Etiqueta de paso a la derecha de la cabecera. */
  readonly label?: string;
  /** Accion principal, en la barra de vidrio inferior. */
  readonly footer?: ReactNode;
  readonly onBack?: () => void;
  /** Marca sobre el titular. Solo la pantalla de acceso la pasa. */
  readonly mark?: ReactNode;
}

/**
 * Plantilla de las pantallas de formulario: acceso, registro, recuperacion,
 * verificacion, desbloqueo, ajustes y el registro de la prueba.
 *
 * SIN TARJETA ALREDEDOR DEL FORMULARIO. Cada campo es su propia superficie de
 * vidrio fuerte sobre el fondo; meter el formulario en otra tarjeta seria
 * vidrio sobre vidrio y le restaria contraste justo a lo que se escribe.
 *
 * @param props Titular, contenido, pie y salida.
 * @returns La pantalla.
 */
export function AuthScreenLayout(props: AuthScreenLayoutProps) {
  const { title, children, eyebrow, subtitle, label, footer, onBack, mark } = props;

  return (
    <Screen foot={footer}>
      {mark === undefined ? null : <View style={styles.mark}>{mark}</View>}
      <ScreenHeader
        title={title}
        eyebrow={eyebrow}
        onBack={onBack}
        subtitle={subtitle}
        label={label}
      />
      <View style={styles.body}>{children}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  mark: { marginTop: gap.lg, marginBottom: gap.xl },
  body: { marginTop: gap.xl, gap: gap.md },
});
