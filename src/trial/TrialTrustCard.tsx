import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { QueuedStudy } from '@/capture/study';
import { ActionButton } from '@/components/ActionButton';
import type { EcgAnalysis } from '@/ecg/EcgAnalysisService';
import { useTheme } from '@/design/theme';
import { type } from '@/design/type';
import { sendTrust, TRIAL_FAILURE_TEXT } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';
import { Stars, TrialCard } from '@/trial/TrialUi';

/**
 * Tarjeta de confianza bajo el resultado de una hoja del modo prueba.
 *
 * Mide tambien cuanto tiempo se miro el resultado antes de calificar: desde que
 * el resultado esta listo en pantalla hasta el toque en las estrellas.
 */
export function TrialTrustCard({
  study,
  analysis,
}: {
  readonly study: QueuedStudy;
  readonly analysis: EcgAnalysis | undefined;
}) {
  const router = useRouter();
  const theme = useTheme();
  const setTrial = useTrial((s) => s.set);
  const sheet = useTrial((s) => s.state?.sheets.find((x) => x.studyId === study.remoteId));
  const [value, setValue] = useState(0);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shownAt = useRef<number | null>(null);
  const trial = study.metadata.trial;

  useEffect(() => {
    if (analysis?.status === 'ready' && shownAt.current === null) {
      shownAt.current = Date.now();
    }
  }, [analysis?.status]);

  if (!trial || !study.remoteId) {
    return null;
  }

  if (analysis?.status === 'failed') {
    return (
      <TrialCard>
        <Text style={[type.section, { color: theme.textHigh }]}>
          Hoja {trial.caseNumber}: no se pudo leer
        </Text>
        <Text style={[type.caption, { color: theme.textLow }]}>
          Vuelve a «Mis hojas» y tómala de nuevo: hoja entera, más recta, con buena luz y las 4
          esquinas en el papel.
        </Text>
        <ActionButton
          label="Volver a mis hojas"
          variant="primary"
          onPress={() => router.replace('/trial')}
        />
      </TrialCard>
    );
  }

  if (analysis?.status !== 'ready') {
    return null;
  }

  const done = sent || sheet?.trustGiven === true;

  const rate = async (v: number) => {
    setValue(v);
    const seconds = shownAt.current ? (Date.now() - shownAt.current) / 1000 : 0;
    const result = await sendTrust(study.remoteId as string, v, Math.round(seconds * 10) / 10);
    if (!result.ok) {
      setError(TRIAL_FAILURE_TEXT[result.reason]);
      return;
    }
    setError(null);
    setSent(true);
    setTrial(result.value);
  };

  return (
    <TrialCard>
      <Text style={[type.section, { color: theme.textHigh }]}>Hoja {trial.caseNumber}</Text>
      <Text style={[type.body, { color: theme.textHigh }]}>
        ¿Qué tanto confías en este resultado?
      </Text>
      <Stars value={value} onChange={(v) => void rate(v)} />
      <Text style={[type.caption, styles.center, { color: theme.textLow }]}>
        1 = nada · 5 = totalmente
      </Text>
      {error ? <Text style={[type.caption, { color: theme.textHigh }]}>{error}</Text> : null}
      {done ? (
        <ActionButton
          label="Listo, volver a mis hojas"
          variant="primary"
          onPress={() => router.replace('/trial')}
        />
      ) : null}
    </TrialCard>
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
