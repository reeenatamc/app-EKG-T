import { useRouter } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { deleteStudy } from '@/capture/deleteStudy';
import type { QueuedStudy } from '@/capture/study';
import { studyActions } from '@/capture/studyActions';
import { formatStudyDate } from '@/capture/studyDate';
import { studyState, type StudyState } from '@/capture/studyState';
import { useUploadQueue } from '@/capture/uploadQueue';
import { SwipeDeleteAction } from '@/components/SwipeDeleteAction';
import { Button } from '@/components/ui/Button';
import { EcgThumb } from '@/components/ui/EcgArt';
import { ListRow, RowStatus } from '@/components/ui/List';
import { MOUNT_COPY, QUEUE_TEXT, UPLOAD_FAILURE_COPY } from '@/constants/captureText';
import { observationLabel } from '@/constants/labelsEs';
import {
  ANALYSIS_FAILURE_COPY,
  DELETE_STUDY_TEXT,
  STATUS_DETAIL,
  STUDY_STATE_TEXT,
} from '@/constants/studyText';
import { gap } from '@/design/tokens';
import { useAnalyses } from '@/ecg/analyses';
import { variantForLabel } from '@/ecg/artPath';
import type { EcgAnalysis } from '@/ecg/EcgAnalysisService';
import { artSeed, headlineObservation } from '@/shell/studyList';

interface StudyListRowProps {
  readonly study: QueuedStudy;
}

/**
 * Una fila de estudio dentro de una lista de vidrio del inicio o el historial.
 *
 * Delante, la hoja ilustrada del hallazgo principal (nunca la foto del
 * usuario); en medio, el hallazgo o el formato y la fecha; detras, el estado en
 * texto. Los que se pueden borrar se deslizan hacia la derecha, y un lector de
 * pantalla tiene la misma accion en el menu de acciones.
 *
 * CERO VIDRIO AQUI DENTRO: la fila vive en una tarjeta translucida y no pinta
 * fondo propio, asi que no anade ninguna pasada de desenfoque por fila.
 *
 * @param props El estudio.
 * @returns La fila.
 */
export function StudyListRow({ study }: StudyListRowProps) {
  const actions = studyActions(study);
  const canDelete = actions.canDiscard || actions.canRemove;

  if (!canDelete) {
    return <StudyRow study={study} canOpen={actions.canOpen} canRetry={actions.canRetry} />;
  }

  return (
    <ReanimatedSwipeable
      friction={2}
      leftThreshold={40}
      overshootLeft={false}
      renderLeftActions={(progress, _translation, methods) => (
        <SwipeDeleteAction progress={progress} onPress={() => confirmDelete(study, methods)} />
      )}
    >
      <StudyRow
        study={study}
        canOpen={actions.canOpen}
        canRetry={actions.canRetry}
        onDelete={() => confirmDelete(study, null)}
      />
    </ReanimatedSwipeable>
  );
}

function confirmDelete(study: QueuedStudy, methods: SwipeableMethods | null): void {
  const close = () => methods?.close();

  Alert.alert(
    DELETE_STUDY_TEXT.title,
    study.status === 'uploaded' ? DELETE_STUDY_TEXT.removeBody : DELETE_STUDY_TEXT.discardBody,
    [
      { text: DELETE_STUDY_TEXT.cancel, style: 'cancel', onPress: close },
      {
        text: DELETE_STUDY_TEXT.confirm,
        style: 'destructive',
        onPress: () => deleteStudy(study.id),
      },
    ],
    { cancelable: true, onDismiss: close },
  );
}

interface StudyRowProps {
  readonly study: QueuedStudy;
  readonly canOpen: boolean;
  readonly canRetry: boolean;
  readonly onDelete?: () => void;
}

function StudyRow({ study, canOpen, canRetry, onDelete }: StudyRowProps) {
  const router = useRouter();
  const analysis = useAnalyses((state) =>
    study.remoteId === null ? undefined : state.byStudy[study.remoteId],
  );
  const state = studyState(study.status, analysis);
  const copy = rowCopy(study, analysis, state);

  return (
    <View
      accessibilityActions={
        onDelete === undefined ? undefined : [{ name: 'delete', label: DELETE_STUDY_TEXT.confirm }]
      }
      onAccessibilityAction={() => onDelete?.()}
    >
      <ListRow
        title={copy.title}
        subtitle={copy.subtitle}
        leading={<EcgThumb variant={copy.variant} seed={artSeed(study.id)} />}
        trailing={<RowStatus text={STUDY_STATE_TEXT[state]} ok={state === 'ready'} />}
        accessibilityLabel={`${copy.title}. ${copy.subtitle}. ${STUDY_STATE_TEXT[state]}`}
        onPress={canOpen ? () => router.push(`/study/${study.id}`) : undefined}
      />
      {canRetry ? <RetryAction studyId={study.id} /> : null}
    </View>
  );
}

function RetryAction({ studyId }: { readonly studyId: string }) {
  const retryStudy = useUploadQueue((state) => state.retryStudy);
  return (
    <View style={styles.retry}>
      <Button label={QUEUE_TEXT.retry} onPress={() => retryStudy(studyId)} variant="secondary" />
    </View>
  );
}

/**
 * Titulo, linea de apoyo e imagen de la fila.
 *
 * Un estudio listo se titula con su hallazgo principal; el resto, con el
 * formato de la hoja. La linea de apoyo es la fecha y, si fallo, el motivo.
 */
function rowCopy(study: QueuedStudy, analysis: EcgAnalysis | undefined, state: StudyState) {
  const headline = headlineObservation(analysis);
  const label = headline === null ? null : observationLabel(headline.label);
  const date = formatStudyDate(study.metadata.capturedAt);
  const cause = failureCause(study, analysis, state);
  return {
    title: label ?? MOUNT_COPY[study.metadata.mount].label,
    subtitle: cause === null ? date : `${date} · ${cause}`,
    variant: variantForLabel(label),
  };
}

/**
 * Por que no salio, si no salio.
 *
 * @param study Estudio de la fila.
 * @param analysis Su analisis, si se conoce.
 * @param state Estado ya resuelto.
 * @returns La causa en texto, o null si no hay fallo que contar.
 */
function failureCause(
  study: QueuedStudy,
  analysis: EcgAnalysis | undefined,
  state: StudyState,
): string | null {
  if (state !== 'failed') {
    return null;
  }
  if (study.status === 'failed') {
    return study.lastFailure === null ? null : UPLOAD_FAILURE_COPY[study.lastFailure];
  }

  const reason = analysis?.failure ?? null;

  return reason === null ? STATUS_DETAIL.failed : ANALYSIS_FAILURE_COPY[reason];
}

const styles = StyleSheet.create({
  retry: { flexDirection: 'row', paddingHorizontal: gap.lg, paddingBottom: gap.md },
});
