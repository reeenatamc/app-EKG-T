import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Text } from 'react-native';

import { ActionButton } from '@/components/ActionButton';
import { useTheme } from '@/design/theme';
import { type } from '@/design/type';
import { useTrial } from '@/trial/trialStore';
import { TrialCard } from '@/trial/TrialUi';

/** En el inicio, solo para participantes: lleva de vuelta a «Mis hojas». */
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
    <TrialCard>
      <Text style={[type.section, { color: theme.textHigh }]}>Modo prueba</Text>
      <Text style={[type.caption, { color: theme.textLow }]}>
        {state.surveyDone
          ? 'Ya completaste la prueba. ¡Gracias!'
          : `Llevas ${state.completed} de ${state.total} hojas.`}
      </Text>
      <ActionButton
        label="Ir a mis hojas"
        variant="primary"
        onPress={() => router.push('/trial')}
      />
    </TrialCard>
  );
}
