import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EcgArt } from '@/components/ui/EcgArt';
import { HOME_TEXT } from '@/constants/shellText';
import { useTheme } from '@/design/theme';
import { gap, layout, shape } from '@/design/tokens';
import { type } from '@/design/type';

/** Semilla fija de la hoja del inicio: siempre el mismo trazo limpio. */
const HERO_SEED = 7;

/**
 * Tarjeta principal del inicio: vidrio con titulo, una linea de ayuda, la hoja
 * ilustrada y la accion de capturar.
 *
 * Sin degradado ni brillo de vino: el carmin del rediseno es detalle, y el
 * volumen lo da el vidrio sobre el fondo con brillo.
 *
 * @returns La tarjeta.
 */
export function HomeHero() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <Card radius={shape.hero} style={styles.card}>
      <Text accessibilityRole="header" style={[type.cardTitle, { color: theme.textHigh }]}>
        {HOME_TEXT.heroTitle}
      </Text>
      <Text style={[type.small, styles.hint, { color: theme.textLow }]}>
        {HOME_TEXT.newStudyHint}
      </Text>
      <EcgArt
        variant="normal"
        seed={HERO_SEED}
        height={layout.heroArt}
        beats={4}
        radius={shape.art}
        style={styles.art}
      />
      <Button icon="camera" label={HOME_TEXT.newStudy} onPress={() => router.push('/capture')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: gap.lg },
  hint: { marginTop: gap.xs },
  art: { marginVertical: gap.lg },
});
