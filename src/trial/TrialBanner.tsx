import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { TRIAL_BANNER_TEXT as T } from '@/constants/trialText';
import { useTheme } from '@/design/theme';
import { gap } from '@/design/tokens';
import { type } from '@/design/type';
import { useTrial } from '@/trial/trialStore';

/**
 * En el inicio, solo para participantes: el avance y el camino de vuelta a «Mis hojas».
 *
 * @returns La tarjeta, o nada si la cuenta no esta en una prueba.
 */
export function TrialBanner() {
  const router = useRouter();
  const theme = useTheme();
  const state = useTrial((s) => s.state);
  const isParticipant = useTrial((s) => s.isParticipant);
  const refresh = useTrial((s) => s.refresh);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!isParticipant || !state) {
    return null;
  }

  return (
    <Card padded style={styles.card}>
      <Text style={[type.cardTitle, { color: theme.textHigh }]}>{T.title}</Text>
      <Text style={[type.small, { color: theme.textLow }]}>
        {state.surveyDone ? T.finished : T.progress(state.completed, state.total)}
      </Text>
      <ProgressBar value={state.total === 0 ? 0 : state.completed / state.total} />
      <Button label={T.action} onPress={() => router.push('/trial')} style={styles.action} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: gap.sm, marginTop: gap.lg },
  action: { marginTop: gap.sm },
});
