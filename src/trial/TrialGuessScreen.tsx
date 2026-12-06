import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EcgArt } from '@/components/ui/EcgArt';
import { OptionGrid } from '@/components/ui/OptionGrid';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader, ScreenTitle } from '@/components/ui/ScreenHeader';
import { InlineMessage } from '@/components/ui/SectionHeader';
import { SwipeButton } from '@/components/ui/SwipeButton';
import { TRIAL_GUESS_TEXT as T, TRIAL_HUB_TEXT } from '@/constants/trialText';
import { gap, inset, layout } from '@/design/tokens';
import { variantForSheet } from '@/ecg/artPath';
import { GUESS_OPTIONS, sendGuess, TRIAL_FAILURE_TEXT, type Guess } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';

/** Las opciones de la cuadricula; «No sé» va aparte, como enlace. */
const GRID_OPTIONS = GUESS_OPTIONS.filter((option) => option.value !== 'unsure');

/**
 * «¿Qué crees que es?»: se pregunta ANTES de enseñar el resultado de la app.
 *
 * Si se preguntara despues, la respuesta copiaria lo que dijo la app. Asi se
 * puede comparar lo que el estudiante creia con lo que dijo la app y con el
 * diagnostico real. «No sé» es una respuesta valida: nadie tiene que adivinar.
 *
 * La hoja se ve con su imagen precargada, no con la foto que se tomo.
 *
 * @returns La pantalla.
 */
export function TrialGuessScreen() {
  const router = useRouter();
  const { local, study, sheet } = useLocalSearchParams<{
    local: string;
    study: string;
    sheet: string;
  }>();
  const guess = useGuess(study, local);
  const number = Number(sheet) || 0;

  return (
    <Screen
      header={<ScreenHeader onBack={() => router.back()} label={TRIAL_HUB_TEXT.sheet(number)} />}
      foot={
        <SwipeButton
          label={T.submit}
          onConfirm={() => void guess.submit()}
          busy={guess.busy}
          disabled={guess.choice === null}
        />
      }
    >
      <GuessBody number={number} guess={guess} />
    </Screen>
  );
}

type GuessState = ReturnType<typeof useGuess>;

function GuessBody({ number, guess }: { readonly number: number; readonly guess: GuessState }) {
  return (
    <>
      <ScreenTitle title={T.title} subtitle={T.subtitle} />
      <Card style={styles.art}>
        <EcgArt variant={variantForSheet(number)} seed={number} height={layout.guessArt} large />
      </Card>
      <InlineMessage text={guess.error} />
      <View style={styles.options}>
        <OptionGrid
          options={GRID_OPTIONS}
          value={guess.choice}
          onChange={guess.choose}
          accessibilityLabel={T.options}
        />
      </View>
      <Button
        label={T.unsure}
        variant={guess.choice === 'unsure' ? 'link' : 'quiet'}
        onPress={() => guess.choose('unsure')}
      />
    </>
  );
}

/**
 * Eleccion y envio de la respuesta.
 *
 * @param study Identificador del estudio en el servidor.
 * @param local Identificador del estudio en este telefono, para abrir el resultado.
 * @returns Estado y acciones.
 */
function useGuess(study: string | undefined, local: string | undefined) {
  const router = useRouter();
  const setTrial = useTrial((s) => s.set);
  const [choice, setChoice] = useState<Guess | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const choose = (value: Guess) => {
    setChoice(value);
    setError(null);
  };
  const submit = async () => {
    if (choice === null || !study) {
      setError(T.missing);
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
  return { choice, choose, submit, busy, error };
}

const styles = StyleSheet.create({
  art: { marginTop: gap.lg, padding: gap.sm },
  options: { marginTop: inset.tile },
});
