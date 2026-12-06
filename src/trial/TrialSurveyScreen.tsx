import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ActionButton } from '@/components/ActionButton';
import { Background } from '@/design/Background';
import { useTheme } from '@/design/theme';
import { gap, radius } from '@/design/tokens';
import { type } from '@/design/type';
import { useSafePadding } from '@/shell/safePadding';
import { sendSurvey, TRIAL_FAILURE_TEXT } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';
import { LikertQuestion } from '@/trial/TrialUi';

/**
 * Cuestionario final: SUS (Brooke, 1996), cuatro preguntas de confianza
 * adaptadas de Jian, Bisantz y Drury (2000) y un comentario libre. Los textos
 * vienen del servidor, para que la app y el analisis usen exactamente los mismos.
 */
export function TrialSurveyScreen() {
  const router = useRouter();
  const theme = useTheme();
  const safe = useSafePadding(gap.lg, gap.xl);
  const state = useTrial((s) => s.state);
  const setTrial = useTrial((s) => s.set);
  const susItems = state?.susItems ?? [];
  const trustItems = state?.trustItems ?? [];
  const [sus, setSus] = useState<(number | null)[]>(susItems.map(() => null));
  const [trust, setTrust] = useState<(number | null)[]>(trustItems.map(() => null));
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const missing = sus.filter((v) => v === null).length + trust.filter((v) => v === null).length;

  const submit = async () => {
    if (missing > 0) {
      const numbers = [...sus, ...trust]
        .map((v, i) => (v === null ? i + 1 : null))
        .filter((n): n is number => n !== null);
      setError(
        numbers.length === 1
          ? `Falta responder la pregunta ${numbers[0]}.`
          : `Faltan las preguntas ${numbers.slice(0, -1).join(', ')} y ${numbers[numbers.length - 1]}.`,
      );
      return;
    }
    setBusy(true);
    const result = await sendSurvey(sus as number[], trust as number[], comment);
    setBusy(false);
    if (!result.ok) {
      setError(TRIAL_FAILURE_TEXT[result.reason]);
      return;
    }
    setTrial(result.value);
    router.replace('/trial');
  };

  return (
    <Background atmosphere={false}>
      <ScrollView
        contentContainerStyle={[styles.content, safe]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[type.eyebrow, { color: theme.textLow }]}>Último paso</Text>
        <Text style={[type.headline, { color: theme.textHigh }]}>¿Qué te pareció la app?</Text>
        <Text style={[type.body, { color: theme.textLow }]}>
          Marca de 1 a 5 qué tan de acuerdo estás con cada frase. No hay respuestas buenas ni malas.
        </Text>

        <Text style={[type.section, { color: theme.textHigh }]}>Uso de la app</Text>
        {susItems.map((text, i) => (
          <LikertQuestion
            key={`s${i}`}
            index={i + 1}
            text={text}
            value={sus[i] ?? null}
            onChange={(v) => setSus((prev) => prev.map((p, j) => (j === i ? v : p)))}
          />
        ))}

        <Text style={[type.section, { color: theme.textHigh }]}>Confianza en los resultados</Text>
        {trustItems.map((text, i) => (
          <LikertQuestion
            key={`t${i}`}
            index={susItems.length + i + 1}
            text={text}
            value={trust[i] ?? null}
            onChange={(v) => setTrust((prev) => prev.map((p, j) => (j === i ? v : p)))}
          />
        ))}

        <Text style={[type.section, { color: theme.textHigh }]}>¿Qué te costó más? (opcional)</Text>
        <TextInput
          value={comment}
          onChangeText={setComment}
          multiline
          placeholder="Escribe aquí"
          placeholderTextColor={theme.textLow}
          style={[
            styles.input,
            type.body,
            { color: theme.textHigh, borderColor: theme.edge, backgroundColor: theme.surface },
          ]}
        />

        {error ? <Text style={[type.body, { color: theme.textHigh }]}>{error}</Text> : null}
        <View style={styles.footer}>
          <ActionButton
            label={busy ? 'Enviando…' : 'Enviar respuestas'}
            variant="primary"
            disabled={busy}
            onPress={() => void submit()}
          />
        </View>
      </ScrollView>
    </Background>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: gap.xl, gap: gap.lg },
  input: {
    borderWidth: 1,
    borderRadius: radius.tile,
    padding: gap.lg,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  footer: { paddingBottom: gap.xl },
});
