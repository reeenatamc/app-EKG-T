import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { QueuedStudy } from '@/capture/study';
import { useUploadQueue } from '@/capture/uploadQueue';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EcgArt, EcgThumb } from '@/components/ui/EcgArt';
import { IconButton } from '@/components/ui/IconButton';
import { ListGroup, ListRow, RowStatus } from '@/components/ui/List';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { Greeting, ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TRIAL_HUB_TEXT as T, TRIAL_STAGE_TEXT } from '@/constants/trialText';
import { useTheme } from '@/design/theme';
import { control, gap, inset, layout } from '@/design/tokens';
import { type } from '@/design/type';
import { variantForSheet } from '@/ecg/artPath';
import { greetingFor } from '@/shell/greeting';
import { latestLocalFor, sheetGroup, sheetStage, type SheetStage } from '@/trial/sheetStage';
import type { TrialSheet, TrialState } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';
import { TrialThanks } from '@/trial/TrialThanks';

/** Cada cuanto se pregunta al servidor por el avance mientras la pantalla esta a la vista. */
const REFRESH_MS = 5000;

/**
 * «Mis hojas»: el centro del modo prueba.
 *
 * Reparte las hojas asignadas por lo que toca hacer con cada una: fotografiar,
 * responder, esperar o nada (ya lista). Cada hoja se ve con su imagen
 * precargada, nunca con la foto que tomo el estudiante. Cuando todas estan
 * calificadas abre el cuestionario, y al terminarlo muestra el cierre.
 *
 * @returns La pantalla.
 */
export function TrialHubScreen() {
  const router = useRouter();
  const state = useTrial((s) => s.state);
  const refresh = useTrial((s) => s.refresh);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      const timer = setInterval(() => void refresh(), REFRESH_MS);
      return () => clearInterval(timer);
    }, [refresh]),
  );

  if (state === null) {
    return (
      <Screen>
        <Text style={[type.title, styles.loading]}>{T.loading}</Text>
        <Button label={T.goHome} variant="secondary" onPress={() => router.replace('/home')} />
      </Screen>
    );
  }
  return state.surveyDone ? <TrialThanks state={state} /> : <Hub state={state} />;
}

interface Entry {
  readonly sheet: TrialSheet;
  readonly local: QueuedStudy | undefined;
  readonly stage: SheetStage;
}

function Hub({ state }: { readonly state: TrialState }) {
  const studies = useUploadQueue((s) => s.studies);
  const actions = useSheetActions();
  const entries: Entry[] = state.sheets.map((sheet) => {
    const local = latestLocalFor(studies, sheet.number);
    return { sheet, local, stage: sheetStage(sheet, local) };
  });
  const group = (g: ReturnType<typeof sheetGroup>) =>
    entries.filter((e) => sheetGroup(e.stage) === g);
  const allRated = state.total > 0 && state.completed >= state.total;

  return (
    <Screen header={<HubHeader name={state.participant.fullName} />}>
      <ProgressCard done={state.completed} total={state.total} />
      {allRated ? <SurveyCard /> : null}
      <ShootSection entries={group('shoot')} onShoot={actions.shoot} />
      <SheetList title={T.toAnswer} entries={group('answer')} onOpen={actions.open} />
      <SheetList title={T.inProgress} entries={group('progress')} />
      <SheetList title={T.done} entries={group('done')} onOpen={actions.open} />
      <Tips />
    </Screen>
  );
}

function HubHeader({ name }: { readonly name: string }) {
  const first = name.split(' ')[0] ?? name;
  return (
    <ScreenHeader
      left={<Greeting lead={`${greetingFor(new Date())},`} name={first} />}
      right={<Avatar name={first} />}
    />
  );
}

/**
 * Lo que hace cada toque sobre una hoja: fotografiarla o abrir su siguiente paso.
 *
 * @returns Las dos acciones.
 */
function useSheetActions() {
  const router = useRouter();
  const start = useTrial((s) => s.start);

  const shoot = (n: number) => {
    start(n);
    router.push('/capture');
  };
  const open = ({ sheet, local, stage }: Entry) => {
    if (local === undefined) return;
    if (stage === 'guess') {
      router.push({
        pathname: '/trial-guess',
        params: { local: local.id, study: sheet.studyId ?? '', sheet: String(sheet.number) },
      });
      return;
    }
    router.push(`/study/${local.id}`);
  };
  return { shoot, open };
}

function ProgressCard({ done, total }: { readonly done: number; readonly total: number }) {
  const theme = useTheme();
  return (
    <Card padded>
      <View style={styles.progressRow}>
        <Text style={[type.text, { color: theme.textLow }]}>{T.progress}</Text>
        <Text style={[type.textStrong, { color: theme.textHigh }]}>
          {T.progressValue(done, total)}
        </Text>
      </View>
      <ProgressBar
        value={total === 0 ? 0 : done / total}
        accessibilityLabel={T.progressValue(done, total)}
      />
    </Card>
  );
}

function SurveyCard() {
  const router = useRouter();
  const theme = useTheme();
  return (
    <Card padded style={styles.survey}>
      <Text style={[type.cardTitle, { color: theme.textHigh }]}>{T.surveyTitle}</Text>
      <Text style={[type.small, { color: theme.textLow }]}>{T.surveyBody}</Text>
      <Button
        label={T.surveyAction}
        onPress={() => router.push('/trial-survey')}
        style={styles.surveyButton}
      />
    </Card>
  );
}

interface ShootProps {
  readonly entries: readonly Entry[];
  readonly onShoot: (n: number) => void;
}

/** Carrusel horizontal de las hojas por fotografiar. */
function ShootSection({ entries, onShoot }: ShootProps) {
  if (entries.length === 0) return null;
  return (
    <>
      <SectionHeader title={T.toShoot} aside={String(entries.length)} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.carousel}
        contentContainerStyle={styles.carouselContent}
      >
        {entries.map((entry) => (
          <SheetCard
            key={entry.sheet.number}
            entry={entry}
            onShoot={() => onShoot(entry.sheet.number)}
          />
        ))}
      </ScrollView>
    </>
  );
}

function SheetCard({ entry, onShoot }: { readonly entry: Entry; readonly onShoot: () => void }) {
  const theme = useTheme();
  const n = entry.sheet.number;
  return (
    <Card style={styles.sheetCard}>
      <EcgArt variant={variantForSheet(n)} seed={n} height={layout.sheetArt} large />
      <View style={styles.sheetMeta}>
        <View style={styles.sheetTexts}>
          <Text style={[type.cardTitle, { color: theme.textHigh }]}>{T.sheet(n)}</Text>
          <Text numberOfLines={2} style={[type.small, { color: theme.textLow }]}>
            {TRIAL_STAGE_TEXT[entry.stage]}
          </Text>
        </View>
        <ShootButton label={T.shoot(n)} onPress={onShoot} />
      </View>
    </Card>
  );
}

function ShootButton({ label, onPress }: { readonly label: string; readonly onPress: () => void }) {
  // El boton de la camara de cada hoja es el unico relleno solido de la tarjeta.
  return (
    <IconButton icon="camera" label={label} onPress={onPress} tone="solid" side={control.sheetGo} />
  );
}

interface ListProps {
  readonly title: string;
  readonly entries: readonly Entry[];
  readonly onOpen?: (entry: Entry) => void;
}

function SheetList({ title, entries, onOpen }: ListProps) {
  if (entries.length === 0) return null;
  return (
    <>
      <SectionHeader title={title} />
      <ListGroup>
        {entries.map((entry) => (
          <ListRow
            key={entry.sheet.number}
            title={T.sheet(entry.sheet.number)}
            subtitle={entry.stage === 'done' ? undefined : TRIAL_STAGE_TEXT[entry.stage]}
            leading={
              <EcgThumb variant={variantForSheet(entry.sheet.number)} seed={entry.sheet.number} />
            }
            trailing={
              entry.stage === 'done' ? <RowStatus text={TRIAL_STAGE_TEXT.done} ok /> : undefined
            }
            chevron={onOpen !== undefined && entry.local !== undefined && entry.stage !== 'done'}
            onPress={
              onOpen !== undefined && entry.local !== undefined ? () => onOpen(entry) : undefined
            }
          />
        ))}
      </ListGroup>
    </>
  );
}

function Tips() {
  const theme = useTheme();
  return (
    <>
      <SectionHeader title={T.beforeEach} />
      <ListGroup>
        {T.tips.map((tip, k) => (
          <ListRow
            key={tip}
            title={tip}
            plain
            leading={
              <Text style={[type.textStrong, styles.tipNumber, { color: theme.textLow }]}>
                {k + 1}
              </Text>
            }
          />
        ))}
      </ListGroup>
    </>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: layout.sectionTop, marginBottom: gap.xl },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: gap.md - inset.hair,
  },
  survey: { marginTop: gap.md, gap: gap.xs },
  surveyButton: { marginTop: gap.md },
  carousel: { marginHorizontal: -layout.screen },
  carouselContent: { paddingHorizontal: layout.screen, gap: gap.md, paddingBottom: gap.xs },
  sheetCard: { width: layout.sheetCard, padding: gap.md - inset.hair },
  sheetMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.sm,
    paddingTop: gap.md,
    paddingHorizontal: gap.xs + inset.hair,
    paddingBottom: gap.xs,
  },
  sheetTexts: { flex: 1, gap: inset.hair },
  tipNumber: { width: gap.lg },
});
