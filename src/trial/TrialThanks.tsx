import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useSession } from '@/auth/session';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Greeting } from '@/components/ui/ScreenHeader';
import { StatGrid } from '@/components/ui/StatGrid';
import { TRIAL_THANKS_TEXT as T } from '@/constants/trialText';
import { useTheme } from '@/design/theme';
import { gap, layout } from '@/design/tokens';
import { type } from '@/design/type';
import type { TrialState } from '@/trial/trialApi';

/**
 * Cierre de la prueba: agradecimiento, resumen de lo hecho y salida.
 *
 * Se muestra en lugar de «Mis hojas» cuando el cuestionario ya se envio.
 *
 * @param state Estado de la prueba segun el servidor.
 * @returns La pantalla.
 */
export function TrialThanks({ state }: { readonly state: TrialState }) {
  const router = useRouter();
  const theme = useTheme();
  const close = useSession((s) => s.close);
  const first = state.participant.fullName.split(' ')[0] ?? state.participant.fullName;
  const questions = state.susItems.length + state.trustItems.length;
  const signOut = () => void close().then(() => router.replace('/login'));

  return (
    <Screen foot={<Button label={T.signOut} variant="secondary" onPress={signOut} />}>
      <View style={styles.top}>
        <Greeting lead={T.lead} name={first} />
        <Text style={[type.text, styles.body, { color: theme.textLow }]}>{T.body}</Text>
      </View>
      <StatGrid
        columns={2}
        size="measure"
        items={[
          { value: T.of(state.completed, state.total), label: T.sheets },
          { value: T.of(questions, questions), label: T.questions },
          { value: T.sent, label: T.survey },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { marginTop: layout.thanksTop, marginBottom: gap.xl },
  body: { marginTop: gap.sm },
});
