import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { QueuedStudy } from '@/capture/study';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Stars } from '@/components/ui/Rating';
import { InlineMessage } from '@/components/ui/SectionHeader';
import { TRIAL_RESULT_TEXT as T } from '@/constants/trialText';
import { useTheme } from '@/design/theme';
import { gap } from '@/design/tokens';
import { type } from '@/design/type';
import type { EcgAnalysis } from '@/ecg/EcgAnalysisService';
import { sendTrust, TRIAL_FAILURE_TEXT } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';

interface TrustProps {
  readonly study: QueuedStudy;
  readonly analysis: EcgAnalysis | undefined;
}

/**
 * Tarjeta de confianza bajo el resultado de una hoja del modo prueba.
 *
 * Mide tambien cuanto tiempo se miro el resultado antes de calificar: desde que
 * el resultado esta listo en pantalla hasta el toque en las estrellas.
 *
 * @param props Estudio y su analisis.
 * @returns La tarjeta, o nada si el estudio no es de la prueba.
 */
export function TrialTrustCard({ study, analysis }: TrustProps) {
  const trial = study.metadata.trial;
  if (!trial || !study.remoteId) {
    return null;
  }
  if (analysis?.status === 'failed') {
    return <FailedCard sheet={trial.caseNumber} />;
  }
  if (analysis?.status !== 'ready') {
    return null;
  }
  return <RateCard remoteId={study.remoteId} />;
}

function FailedCard({ sheet }: { readonly sheet: number }) {
  const router = useRouter();
  const theme = useTheme();
  return (
    <Card padded style={styles.card}>
      <Text style={[type.cardTitle, { color: theme.textHigh }]}>{T.failedTitle(sheet)}</Text>
      <Text style={[type.small, { color: theme.textLow }]}>{T.failedBody}</Text>
      <Button label={T.back} onPress={() => router.replace('/trial')} style={styles.action} />
    </Card>
  );
}

function RateCard({ remoteId }: { readonly remoteId: string }) {
  const router = useRouter();
  const theme = useTheme();
  const rating = useRating(remoteId);

  return (
    <Card padded style={styles.card}>
      <Text style={[type.textStrong, { color: theme.textHigh }]}>{T.trust}</Text>
      <View style={styles.stars}>
        <Stars
          value={rating.value}
          onChange={(v) => void rating.rate(v)}
          accessibilityLabel={T.trust}
        />
        <View style={styles.ends}>
          <Text style={[type.small, { color: theme.textLow }]}>{T.trustLow}</Text>
          <Text style={[type.small, { color: theme.textLow }]}>{T.trustHigh}</Text>
        </View>
      </View>
      <InlineMessage text={rating.error} />
      {rating.done ? (
        <Button label={T.back} onPress={() => router.replace('/trial')} style={styles.action} />
      ) : null}
    </Card>
  );
}

/**
 * Envio de la calificacion con el tiempo que se miro el resultado.
 *
 * @param remoteId Estudio en el servidor.
 * @returns Valor, envio, error y si ya quedo calificada.
 */
function useRating(remoteId: string) {
  const setTrial = useTrial((s) => s.set);
  const given = useTrial((s) => s.state?.sheets.find((x) => x.studyId === remoteId)?.trustGiven);
  const [value, setValue] = useState(0);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    // La tarjeta solo se monta con el resultado listo: ahi empieza a contar.
    shownAt.current = Date.now();
  }, []);

  const rate = async (v: number) => {
    setValue(v);
    const seconds = shownAt.current ? (Date.now() - shownAt.current) / 1000 : 0;
    const result = await sendTrust(remoteId, v, Math.round(seconds * 10) / 10);
    if (!result.ok) {
      setError(TRIAL_FAILURE_TEXT[result.reason]);
      return;
    }
    setError(null);
    setSent(true);
    setTrial(result.value);
  };
  return { value, rate, error, done: sent || given === true };
}

const styles = StyleSheet.create({
  card: { marginTop: gap.md, gap: gap.xs },
  stars: { marginTop: gap.sm, alignSelf: 'flex-start' },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  action: { marginTop: gap.md },
});
