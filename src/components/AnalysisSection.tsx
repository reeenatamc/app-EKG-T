import { useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import type { QueuedStudy } from '@/capture/study';
import { MeasurementList } from '@/components/MeasurementList';
import { ObservationList } from '@/components/ObservationList';
import { ProcessingIndicator } from '@/components/ProcessingIndicator';
import { SegmentedControl } from '@/components/SegmentedControl';
import { TwelveLeadViewer } from '@/components/TwelveLeadViewer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TwelveLeadArt } from '@/components/ui/TwelveLeadArt';
import { observationLabel } from '@/constants/labelsEs';
import {
  ANALYSIS_FAILURE_COPY,
  STATUS_DETAIL,
  STATUS_TEXT,
  STUDY_TEXT,
} from '@/constants/studyText';
import { useTheme } from '@/design/theme';
import { gap, layout, shape } from '@/design/tokens';
import { type } from '@/design/type';
import { useAnalyses } from '@/ecg/analyses';
import { variantForLabel } from '@/ecg/artPath';
import type { EcgAnalysis, EcgObservation } from '@/ecg/EcgAnalysisService';
import { presentLeads } from '@/ecg/leads';
import { isWorthRetrying } from '@/ecg/retryable';
import type { EcgSignal, LeadName } from '@/ecg/signal';
import { headlineObservation } from '@/shell/studyList';

interface AnalysisSectionProps {
  readonly study: QueuedStudy;
  readonly analysis: EcgAnalysis | undefined;
}

/**
 * Cuerpo del detalle: el trazado (o la foto original), y segun el estado, el
 * analisis en marcha, sus medidas y observaciones, o el fallo con su reintento.
 *
 * @param props Estudio y su analisis.
 * @returns La seccion.
 */
export function AnalysisSection({ study, analysis }: AnalysisSectionProps) {
  if (analysis === undefined || analysis.status === 'queued' || analysis.status === 'processing') {
    return (
      <>
        <SignalView study={study} analysis={analysis} focusedLeads={null} />
        <ProcessingIndicator isQueued={analysis?.status !== 'processing'} />
      </>
    );
  }

  if (analysis.status === 'failed') {
    return (
      <>
        <SignalView study={study} analysis={analysis} focusedLeads={null} />
        <FailureCard studyId={study.remoteId} analysis={analysis} />
      </>
    );
  }

  return <ReadyAnalysis study={study} analysis={analysis} />;
}

function readingBasis(
  signal: EcgSignal | null,
  observations: readonly EcgObservation[],
): readonly LeadName[] | null {
  if (signal === null) {
    return null;
  }

  const named = [...new Set(observations.flatMap((observation) => observation.leads))];

  return presentLeads(signal, named);
}

interface ReadingBasisProps {
  readonly basis: readonly LeadName[] | null;
  readonly isShown: boolean;
  readonly onToggle: () => void;
}

/** De que derivaciones sale la lectura, y el boton para resaltarlas. */
function ReadingBasis({ basis, isShown, onToggle }: ReadingBasisProps) {
  const theme = useTheme();

  if (basis === null) {
    return null;
  }

  return (
    <View style={styles.basis}>
      <Text style={[type.small, { color: theme.textLow }]}>
        {STUDY_TEXT.basisLabel} {basis.join(' · ')}
      </Text>
      <View style={styles.basisAction}>
        <Button
          label={isShown ? STUDY_TEXT.hideBasis : STUDY_TEXT.showBasis}
          onPress={onToggle}
          variant="secondary"
        />
      </View>
    </View>
  );
}

interface SignalViewProps {
  readonly study: QueuedStudy;
  readonly analysis: EcgAnalysis | undefined;
  readonly focusedLeads: readonly LeadName[] | null;
}

/**
 * Trazado o foto original, con un segmentado encima.
 *
 * Con senal digitalizada se dibuja el trazado real, que es mejor que cualquier
 * ilustracion. Sin ella, una hoja de doce derivaciones ilustrada y una linea
 * que dice que es una ilustracion, para que nadie la lea como el paciente.
 */
function SignalView({ study, analysis, focusedLeads }: SignalViewProps) {
  const [view, setView] = useState<'trace' | 'photo'>('trace');

  return (
    <View>
      <SegmentedControl
        options={[
          { value: 'trace', label: STUDY_TEXT.viewTrace },
          { value: 'photo', label: STUDY_TEXT.viewPhoto },
        ]}
        value={view}
        onChange={setView}
        accessibilityLabel={STUDY_TEXT.viewSwitchLabel}
      />
      <Card style={styles.sheet}>
        {view === 'photo' ? (
          <StudyPhoto study={study} />
        ) : (
          <Trace study={study} analysis={analysis} focusedLeads={focusedLeads} />
        )}
      </Card>
    </View>
  );
}

function Trace({ study, analysis, focusedLeads }: SignalViewProps) {
  const theme = useTheme();
  const signal = analysis?.signal ?? null;

  if (signal !== null) {
    return (
      <TwelveLeadViewer
        signal={signal}
        mount={study.metadata.mount}
        calibration={study.metadata.calibration}
        focusedLeads={focusedLeads}
      />
    );
  }

  const headline = headlineObservation(analysis);
  return (
    <>
      <TwelveLeadArt
        variant={variantForLabel(headline === null ? null : observationLabel(headline.label))}
        height={layout.twelveLead}
      />
      <Text style={[type.small, styles.caption, { color: theme.textLow }]}>
        {STUDY_TEXT.artCaption}
      </Text>
    </>
  );
}

function StudyPhoto({ study }: { readonly study: QueuedStudy }) {
  return (
    <Image
      source={{ uri: study.imageUri }}
      style={[styles.photo, { aspectRatio: study.imageWidth / study.imageHeight }]}
      resizeMode="contain"
      accessibilityLabel={STUDY_TEXT.viewPhoto}
    />
  );
}

function ReadyAnalysis({ study, analysis }: { study: QueuedStudy; analysis: EcgAnalysis }) {
  const [showBasis, setShowBasis] = useState(false);
  const { signal } = analysis;
  const basis = useMemo(() => readingBasis(signal, analysis.observations), [signal, analysis]);

  return (
    <>
      <SignalView study={study} analysis={analysis} focusedLeads={showBasis ? basis : null} />
      {analysis.measurements === null ? null : (
        <>
          <SectionHeader title={STUDY_TEXT.measurementsSection} />
          <MeasurementList measurements={analysis.measurements} />
        </>
      )}
      <SectionHeader title={STUDY_TEXT.observationsSection} />
      <ReadingBasis basis={basis} isShown={showBasis} onToggle={() => setShowBasis((on) => !on)} />
      <ObservationList observations={analysis.observations} />
    </>
  );
}

function FailureCard({ studyId, analysis }: { studyId: string | null; analysis: EcgAnalysis }) {
  const theme = useTheme();
  const retry = useAnalyses((state) => state.retry);
  const canRetry = studyId !== null && isWorthRetrying(analysis.failure);

  return (
    <Card style={styles.failure}>
      <Text style={[type.cardTitle, { color: theme.textHigh }]}>{STATUS_TEXT.failed}</Text>
      <Text style={[type.text, { color: theme.textLow }]}>
        {analysis.failure === null ? STATUS_DETAIL.failed : ANALYSIS_FAILURE_COPY[analysis.failure]}
      </Text>
      {canRetry ? <Button label={STUDY_TEXT.retryAnalysis} onPress={() => retry(studyId)} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  sheet: { marginTop: gap.md, padding: gap.sm },
  caption: { padding: gap.sm },
  photo: { width: '100%', borderRadius: shape.thumb },
  basis: { gap: gap.sm, marginBottom: gap.md },
  basisAction: { flexDirection: 'row', alignSelf: 'flex-start' },
  failure: { marginTop: gap.lg, gap: gap.sm },
});
