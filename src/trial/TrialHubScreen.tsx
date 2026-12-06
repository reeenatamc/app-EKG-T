import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useSession } from '@/auth/session';
import type { QueuedStudy } from '@/capture/study';
import { useUploadQueue } from '@/capture/uploadQueue';
import { ActionButton } from '@/components/ActionButton';
import { Background } from '@/design/Background';
import { useTheme } from '@/design/theme';
import { gap } from '@/design/tokens';
import { type } from '@/design/type';
import { useSafePadding } from '@/shell/safePadding';
import type { TrialSheet } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';
import { TrialCard } from '@/trial/TrialUi';

/**
 * «Mis hojas»: el centro del modo prueba.
 *
 * Lista las hojas asignadas y, para cada una, el siguiente paso: fotografiarla,
 * esperar el analisis, ver el resultado y calificar la confianza, o repetirla si
 * no se pudo leer. Cuando todas estan calificadas abre el cuestionario final.
 */
export function TrialHubScreen() {
  const router = useRouter();
  const theme = useTheme();
  const safe = useSafePadding(gap.lg, gap.xl);
  const state = useTrial((s) => s.state);
  const refresh = useTrial((s) => s.refresh);
  const start = useTrial((s) => s.start);
  const studies = useUploadQueue((s) => s.studies);
  const close = useSession((s) => s.close);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      const timer = setInterval(() => void refresh(), 5000);
      return () => clearInterval(timer);
    }, [refresh]),
  );

  if (!state) {
    return (
      <Background atmosphere={false}>
        <View style={[styles.content, safe]}>
          <Text style={[type.headline, { color: theme.textHigh }]}>Cargando tus hojas…</Text>
          <ActionButton
            label="Ir al inicio"
            variant="secondary"
            onPress={() => router.replace('/home')}
          />
        </View>
      </Background>
    );
  }

  const localFor = (n: number): QueuedStudy | undefined =>
    [...studies].reverse().find((s) => s.metadata.trial?.caseNumber === n);

  const allRated = state.total > 0 && state.completed >= state.total;

  return (
    <Background atmosphere={false}>
      <ScrollView contentContainerStyle={[styles.content, safe]}>
        <View style={styles.header}>
          <Text style={[type.eyebrow, { color: theme.textLow }]}>{state.campaign.name}</Text>
          <Text style={[type.headline, { color: theme.textHigh }]}>
            Hola, {state.participant.fullName.split(' ')[0]}
          </Text>
          <Text style={[type.body, { color: theme.textLow }]}>
            Te tocan {state.total} hojas. Busca cada número en las hojas impresas, tómale foto con
            la app y luego di cuánto confías en el resultado. Llevas {state.completed} de{' '}
            {state.total}.
          </Text>
        </View>

        <TrialCard>
          <Text style={[type.section, { color: theme.textHigh }]}>Antes de cada foto</Text>
          <Text style={[type.caption, { color: theme.textLow }]}>
            Hoja entera, plana y con buena luz. Celular horizontal. Marca las 4 esquinas del papel.
            En formato elige «3x4 con tira de ritmo»: todas las hojas de la prueba tienen 3 filas de
            4 derivaciones y una tira larga abajo.
          </Text>
        </TrialCard>

        {state.sheets.map((sheet) => (
          <SheetRow
            key={sheet.number}
            sheet={sheet}
            local={localFor(sheet.number)}
            onShoot={() => {
              start(sheet.number);
              router.push('/capture');
            }}
            onOpen={(id) => router.push(`/study/${id}`)}
            onGuess={(id) =>
              router.push({
                pathname: '/trial-guess',
                params: { local: id, study: sheet.studyId ?? '', sheet: String(sheet.number) },
              })
            }
          />
        ))}

        {allRated && !state.surveyDone ? (
          <TrialCard>
            <Text style={[type.section, { color: theme.textHigh }]}>¡Terminaste las hojas!</Text>
            <Text style={[type.caption, { color: theme.textLow }]}>
              Último paso: 15 preguntas cortas, unos 3 minutos.
            </Text>
            <ActionButton
              label="Responder el cuestionario"
              variant="primary"
              onPress={() => router.push('/trial-survey')}
            />
          </TrialCard>
        ) : null}

        {state.surveyDone ? (
          <TrialCard>
            <Text style={[type.section, { color: theme.textHigh }]}>¡Gracias por participar!</Text>
            <Text style={[type.caption, { color: theme.textLow }]}>
              Ya completaste la prueba. Puedes cerrar la app.
            </Text>
            <ActionButton
              label="Cerrar sesión"
              variant="secondary"
              onPress={() => void close().then(() => router.replace('/login'))}
            />
          </TrialCard>
        ) : null}
      </ScrollView>
    </Background>
  );
}

function SheetRow({
  sheet,
  local,
  onShoot,
  onOpen,
  onGuess,
}: {
  readonly sheet: TrialSheet;
  readonly local: QueuedStudy | undefined;
  readonly onShoot: () => void;
  readonly onOpen: (localId: string) => void;
  readonly onGuess: (localId: string) => void;
}) {
  const theme = useTheme();
  const uploading = local !== undefined && local.status !== 'uploaded' && sheet.studyId === null;
  let status: string;
  let action: React.ReactNode = null;

  if (sheet.trustGiven) {
    status = '✓ Lista';
    if (local)
      action = (
        <ActionButton label="Ver resultado" variant="secondary" onPress={() => onOpen(local.id)} />
      );
  } else if (uploading) {
    status =
      local?.status === 'failed' ? 'No se pudo enviar. Revisa el internet.' : 'Enviando la foto…';
  } else if (sheet.status === 'ready') {
    status = 'Resultado listo';
    // Primero lo que cree el estudiante, a ciegas; despues el resultado.
    action = local ? (
      !sheet.guessGiven ? (
        <ActionButton
          label="¿Qué crees que es? Responde y mira el resultado"
          variant="primary"
          onPress={() => onGuess(local.id)}
        />
      ) : (
        <ActionButton
          label="Ver resultado y calificar"
          variant="primary"
          onPress={() => onOpen(local.id)}
        />
      )
    ) : (
      <ActionButton label="Tomar foto de nuevo" variant="secondary" onPress={onShoot} />
    );
  } else if (sheet.status === 'failed') {
    status =
      'La app no pudo leer esta foto. Tómala de nuevo, más recta y con las esquinas bien marcadas.';
    action = <ActionButton label="Tomar foto de nuevo" variant="primary" onPress={onShoot} />;
  } else if (sheet.studyId !== null) {
    status = 'Analizando… (20 a 40 segundos)';
  } else {
    status = 'Pendiente';
    action = (
      <ActionButton
        label={`Fotografiar hoja ${sheet.number}`}
        variant="primary"
        onPress={onShoot}
      />
    );
  }

  return (
    <TrialCard>
      <View style={styles.rowHead}>
        <Text style={[type.vital, { color: theme.textHigh }]}>Hoja {sheet.number}</Text>
        <Text style={[type.caption, styles.status, { color: theme.textLow }]}>{status}</Text>
      </View>
      {action}
    </TrialCard>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: gap.xl, gap: gap.lg },
  header: { gap: gap.sm },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: gap.lg },
  status: { flex: 1 },
});
