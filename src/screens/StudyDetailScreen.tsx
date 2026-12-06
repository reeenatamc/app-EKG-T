import { View } from 'react-native';

import type { QueuedStudy } from '@/capture/study';
import { formatStudyDate } from '@/capture/studyDate';
import { useUploadQueue } from '@/capture/uploadQueue';
import { AnalysisSection } from '@/components/AnalysisSection';
import { ClinicalDisclaimer } from '@/components/ClinicalDisclaimer';
import { StudyNotes } from '@/components/StudyNotes';
import { StudyReportActions } from '@/components/StudyReportActions';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader, ScreenTitle } from '@/components/ui/ScreenHeader';
import { MOUNT_COPY } from '@/constants/captureText';
import { observationLabel } from '@/constants/labelsEs';
import { STUDY_TEXT } from '@/constants/studyText';
import { Background } from '@/design/Background';
import { useAnalysis } from '@/ecg/analyses';
import type { EcgAnalysis } from '@/ecg/EcgAnalysisService';
import { headlineObservation } from '@/shell/studyList';
import { useGoBack } from '@/shell/useGoBack';
import { TrialTrustCard } from '@/trial/TrialTrustCard';

interface StudyDetailScreenProps {
  readonly studyId: string;
}

/**
 * Detalle de un estudio: cabecera con volver, el hallazgo principal como
 * titulo, el trazado, las medidas, las observaciones, el informe y la nota.
 *
 * @param props Id local del estudio.
 * @returns La pantalla, o el fondo solo si el estudio ya no existe.
 */
export function StudyDetailScreen({ studyId }: StudyDetailScreenProps) {
  const goBack = useGoBack('/history');
  const study = useUploadQueue((state) => state.studies.find((item) => item.id === studyId));
  const analysis = useAnalysis(study?.remoteId ?? null);

  if (study === undefined) {
    return (
      <Background>
        <View />
      </Background>
    );
  }

  return (
    <Screen header={<ScreenHeader onBack={goBack} label={STUDY_TEXT.detailTitle} />}>
      <StudyTitle study={study} analysis={analysis} />
      <AnalysisSection study={study} analysis={analysis} />
      <TrialTrustCard study={study} analysis={analysis} />
      {analysis?.status === 'ready' ? (
        <StudyReportActions study={study} analysis={analysis} />
      ) : null}
      <StudyNotes studyId={study.id} />
      <ClinicalDisclaimer />
    </Screen>
  );
}

interface StudyTitleProps {
  readonly study: QueuedStudy;
  readonly analysis: EcgAnalysis | undefined;
}

/**
 * Titulo del estudio: el hallazgo principal si ya esta listo, o el formato.
 * Encima, el identificador y la fecha; debajo, formato y calibracion.
 */
function StudyTitle({ study, analysis }: StudyTitleProps) {
  const { calibration, capturedAt, mount, anonymousId } = study.metadata;
  const headline = headlineObservation(analysis);

  return (
    <ScreenTitle
      eyebrow={`${anonymousId} · ${formatStudyDate(capturedAt, true)}`}
      title={headline === null ? MOUNT_COPY[mount].label : observationLabel(headline.label)}
      subtitle={`${MOUNT_COPY[mount].label} · ${calibration.speedMmPerSecond} mm/s · ${calibration.gainMmPerMillivolt} mm/mV`}
    />
  );
}
