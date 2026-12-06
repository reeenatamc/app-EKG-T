import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '@/components/ActionButton';
import { Background } from '@/design/Background';
import { useTheme } from '@/design/theme';
import { brand, gap, radius } from '@/design/tokens';
import { type } from '@/design/type';
import { useSafePadding } from '@/shell/safePadding';
import { GUESS_OPTIONS, sendGuess, TRIAL_FAILURE_TEXT, type Guess } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';

/**
 * «¿Qué crees que es?»: se pregunta ANTES de enseñar el resultado de la app.
 *
 * Si se preguntara despues, la respuesta copiaria lo que dijo la app. Asi se
 * puede comparar lo que el estudiante creia con lo que dijo la app y con el
 * diagnostico real. «No sé» es una respuesta valida: nadie tiene que adivinar.
 */
export function TrialGuessScreen() {
  const router = useRouter();
  const theme = useTheme();
  const safe = useSafePadding(gap.lg, gap.xl);
  const { local, study, sheet } = useLocalSearchParams<{
    local: string;
    study: string;
    sheet: string;
  }>();
  const setTrial = useTrial((s) => s.set);
  const [choice, setChoice] = useState<Guess | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (choice === null || !study) {
      setError('Elige una opción. Si no estás seguro, elige «No sé».');
      return;
    }
    setBusy(true);
    const result = await sendGuess(study, choice);
    setBusy(false);
    if (!result.ok) {
      setError(TRIAL_FAILURE_TEXT[result.reason]);
      return;
    }
    setTrial(result.value);
    router.replace(`/study/${local}`);
  };

  return (
    <Background atmosphere={false}>
      <ScrollView contentContainerStyle={[styles.content, safe]}>
        <View style={styles.header}>
          <Text style={[type.eyebrow, { color: theme.textLow }]}>Hoja {sheet}</Text>
          <Text style={[type.headline, { color: theme.textHigh }]}>¿Qué crees que es?</Text>
          <Text style={[type.body, { color: theme.textLow }]}>
            Mira la hoja impresa y elige lo que te parece. Después verás lo que dijo la app. No hay
            respuestas buenas ni malas.
          </Text>
        </View>

        <View style={styles.options}>
          {GUESS_OPTIONS.map((o) => {
            const on = o.value === choice;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  setChoice(o.value);
                  setError(null);
                }}
                style={[
                  styles.option,
                  {
                    borderColor: on ? brand.carmine : theme.edge,
                    backgroundColor: on ? brand.carmine : theme.surface,
                  },
                ]}
              >
                <Text style={[type.body, { color: on ? '#FFFFFF' : theme.textHigh }]}>
                  {o.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {error ? <Text style={[type.body, { color: theme.textHigh }]}>{error}</Text> : null}

        <ActionButton
          label={busy ? 'Guardando…' : 'Ver el resultado de la app'}
          variant="primary"
          disabled={busy}
          onPress={() => void submit()}
        />
      </ScrollView>
    </Background>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: gap.xl, gap: gap.lg },
  header: { gap: gap.sm },
  options: { gap: gap.sm },
  option: {
    borderWidth: 1,
    borderRadius: radius.tile,
    paddingHorizontal: gap.lg,
    paddingVertical: gap.md,
  },
});
