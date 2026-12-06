import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { GroupLabel } from '@/components/ui/SectionHeader';
import { gap } from '@/design/tokens';

interface SettingsSectionProps {
  readonly title: string;
  readonly children: ReactNode;
}

/**
 * Seccion con su etiqueta pequena en gris encima, como «Accesibilidad» o
 * «Calibración».
 *
 * @param props Titulo y contenido.
 * @returns La seccion.
 */
export function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <View>
      <GroupLabel text={title} />
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: gap.sm },
});
