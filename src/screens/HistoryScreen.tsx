import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import type { QueuedStudy } from '@/capture/study';
import { studyState } from '@/capture/studyState';
import { useQueueHydrated, useUploadQueue } from '@/capture/uploadQueue';
import { ClinicalDisclaimer } from '@/components/ClinicalDisclaimer';
import { Notice } from '@/components/Notice';
import { SegmentedControl, type SegmentedOption } from '@/components/SegmentedControl';
import { StudyListRow } from '@/components/StudyListRow';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ListGroup } from '@/components/ui/List';
import { Screen } from '@/components/ui/Screen';
import { ScreenTitle } from '@/components/ui/ScreenHeader';
import { GroupLabel, Note } from '@/components/ui/SectionHeader';
import { QUEUE_TEXT } from '@/constants/captureText';
import { HISTORY_TEXT } from '@/constants/shellText';
import { DELETE_STUDY_TEXT } from '@/constants/studyText';
import { useTheme } from '@/design/theme';
import { gap } from '@/design/tokens';
import { type } from '@/design/type';
import { useAnalyses } from '@/ecg/analyses';
import { historyView } from '@/shell/queueSummary';
import {
  groupByDay,
  matchesFilter,
  type DayGroup,
  type HistoryFilter,
  type StudyGroup,
} from '@/shell/studyList';
import { useTask } from '@/shell/useTask';

const FILTERS: readonly SegmentedOption<HistoryFilter>[] = [
  { value: 'all', label: HISTORY_TEXT.filterAll },
  { value: 'ready', label: HISTORY_TEXT.filterReady },
  { value: 'inProgress', label: HISTORY_TEXT.filterInProgress },
];

const GROUP_TITLES: Readonly<Record<DayGroup, string>> = {
  today: HISTORY_TEXT.groupToday,
  week: HISTORY_TEXT.groupWeek,
  earlier: HISTORY_TEXT.groupEarlier,
};

/**
 * Historial: filtro Todos / Listos / En curso y los estudios agrupados por
 * fecha en listas de vidrio.
 *
 * Deslizar hacia abajo reintenta enviar lo pendiente; si no hay nada que
 * enviar, lo dice en vez de girar en vano.
 *
 * @returns La pantalla.
 */
export function HistoryScreen() {
  const hasHydrated = useQueueHydrated();
  const studies = useUploadQueue((state) => state.studies);
  const view = historyView(hasHydrated, studies.length);
  const sync = useSync(studies);

  return (
    <Screen
      tabBar
      refreshControl={
        view === 'list' ? (
          <RefreshControl refreshing={sync.isBusy} onRefresh={sync.refresh} />
        ) : undefined
      }
    >
      <ScreenTitle title={HISTORY_TEXT.title} />
      {view === 'empty' ? <EmptyHistory /> : null}
      {view === 'list' ? <StudyList studies={studies} notice={sync.notice} /> : null}
    </Screen>
  );
}

/**
 * Vaciado manual de la cola al deslizar hacia abajo.
 *
 * @param studies Estudios de la cola.
 * @returns Si esta en marcha, la accion y el aviso que toque ensenar.
 */
function useSync(studies: readonly QueuedStudy[]) {
  const refreshQueue = useUploadQueue((state) => state.refresh);
  const task = useTask('[cola] el vaciado manual no salio');
  const [foundNothing, setFoundNothing] = useState(false);
  const hasPending = studies.some((study) => study.status !== 'uploaded');

  const refresh = () => {
    setFoundNothing(!hasPending);
    if (hasPending) {
      task.run(refreshQueue);
    }
  };
  const notice = task.hasFailed
    ? QUEUE_TEXT.drainFailure
    : foundNothing
      ? QUEUE_TEXT.nothingToSend
      : null;

  return { isBusy: task.isBusy, refresh, notice };
}

function EmptyHistory() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <Card style={styles.empty}>
      <Text style={[type.cardTitle, { color: theme.textHigh }]}>{HISTORY_TEXT.emptyTitle}</Text>
      <Text style={[type.text, { color: theme.textLow }]}>{HISTORY_TEXT.emptyBody}</Text>
      <Button label={HISTORY_TEXT.emptyAction} onPress={() => router.push('/capture')} />
    </Card>
  );
}

interface StudyListProps {
  readonly studies: readonly QueuedStudy[];
  readonly notice: { readonly title: string; readonly action: string } | null;
}

function StudyList({ studies, notice }: StudyListProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const { groups, hasFailed } = useFilteredGroups(studies, filter);

  return (
    <View style={styles.list}>
      <SegmentedControl
        options={FILTERS}
        value={filter}
        onChange={setFilter}
        accessibilityLabel={HISTORY_TEXT.filterLabel}
      />
      {notice === null ? null : <Notice title={notice.title} action={notice.action} />}
      <DayGroups groups={groups} />
      {hasFailed ? <Note text={DELETE_STUDY_TEXT.swipeHint} /> : null}
      <ClinicalDisclaimer />
    </View>
  );
}

/**
 * Estudios que pasan el filtro, agrupados por fecha, y si hay alguno fallido.
 *
 * @param studies Todos los estudios.
 * @param filter Filtro elegido.
 * @returns Los grupos y si la nota de deslizar para borrar hace falta.
 */
function useFilteredGroups(studies: readonly QueuedStudy[], filter: HistoryFilter) {
  const byStudy = useAnalyses((state) => state.byStudy);
  const stateOf = (study: QueuedStudy) =>
    studyState(study.status, study.remoteId === null ? undefined : byStudy[study.remoteId]);
  return {
    groups: groupByDay(
      studies.filter((study) => matchesFilter(stateOf(study), filter)),
      new Date(),
    ),
    hasFailed: studies.some((study) => stateOf(study) === 'failed'),
  };
}

function DayGroups({ groups }: { readonly groups: readonly StudyGroup<QueuedStudy>[] }) {
  const theme = useTheme();

  if (groups.length === 0) {
    return (
      <Text style={[type.text, styles.filterEmpty, { color: theme.textLow }]}>
        {HISTORY_TEXT.filterEmpty}
      </Text>
    );
  }

  return groups.map(({ group, items }) => (
    <View key={group}>
      <GroupLabel text={GROUP_TITLES[group]} />
      <ListGroup>
        {items.map((study) => (
          <StudyListRow key={study.id} study={study} />
        ))}
      </ListGroup>
    </View>
  ));
}

const styles = StyleSheet.create({
  empty: { gap: gap.md, marginTop: gap.lg },
  list: { marginTop: gap.lg },
  filterEmpty: { marginTop: gap.xl, textAlign: 'center' },
});
