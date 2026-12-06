import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { GroupLabel, Note } from '@/components/ui/SectionHeader';
import {
  groupByCategory,
  isShownObservation,
  observationLabel,
  type ObservationGroup,
} from '@/constants/labelsEs';
import { STUDY_TEXT } from '@/constants/studyText';
import { useTheme } from '@/design/theme';
import { gap, inset, size } from '@/design/tokens';
import { type } from '@/design/type';
import type { EcgObservation } from '@/ecg/EcgAnalysisService';

interface ObservationListProps {
  readonly observations: readonly EcgObservation[];
}

const PERCENT = 100;

const SCORE_DECIMALS = 2;

/**
 * Observaciones del modelo agrupadas por categoria.
 *
 * Cada una con su puntuacion en cifra y en barra carmin; la barra va en gris si
 * no supera el umbral, y las que lo superan llevan «Requiere confirmación».
 * Tocar una fila abre lo que significa su puntuacion. Al pie, una nota gris.
 *
 * @param props Las observaciones.
 * @returns La lista.
 */
export function ObservationList({ observations }: ObservationListProps) {
  const theme = useTheme();

  if (observations.length === 0) {
    return <Text style={[type.text, { color: theme.textLow }]}>{STUDY_TEXT.noObservations}</Text>;
  }

  const groups = groupByCategory(
    observations.filter((observation) => isShownObservation(observation.label)),
  );

  return (
    <View>
      {groups.map((group) => (
        <ObservationGroupCard key={group.category} group={group} />
      ))}
      <Note text={STUDY_TEXT.observationsNote} />
    </View>
  );
}

function ObservationGroupCard({ group }: { readonly group: ObservationGroup }) {
  const theme = useTheme();

  return (
    <View>
      <GroupLabel text={group.title} />
      <Card>
        {group.observations.map((observation, index) => (
          <View
            key={observation.id}
            style={index === 0 ? null : [styles.divided, { borderTopColor: theme.line }]}
          >
            <ObservationRow observation={observation} />
          </View>
        ))}
      </Card>
    </View>
  );
}

function ObservationRow({ observation }: { readonly observation: EcgObservation }) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
      accessibilityLabel={spokenRow(observation, isOpen)}
      onPress={() => setIsOpen((open) => !open)}
      style={({ pressed }) => [styles.row, pressed ? { backgroundColor: theme.line } : null]}
    >
      <View style={styles.line}>
        <Text style={[type.text, styles.label, { color: theme.textHigh }]}>
          {observationLabel(observation.label)}
        </Text>
        <Text style={[type.textStrong, { color: theme.textHigh }]}>{scoreOf(observation)}</Text>
      </View>
      <ProgressBar value={observation.confidence} muted={observation.aboveThreshold === false} />
      {observation.aboveThreshold === true ? (
        <Text style={[type.label, { color: theme.accent }]}>
          {STUDY_TEXT.observationNeedsReview}
        </Text>
      ) : null}
      {isOpen ? <ObservationDetail observation={observation} /> : null}
    </Pressable>
  );
}

function scoreOf(observation: EcgObservation): string {
  return observation.confidence.toFixed(SCORE_DECIMALS).replace('.', ',');
}

function spokenRow(observation: EcgObservation, isOpen: boolean): string {
  const action = isOpen ? STUDY_TEXT.observationClose : STUDY_TEXT.observationOpen;
  const confidence = `${Math.floor(observation.confidence * PERCENT)}% ${STUDY_TEXT.confidenceLabel}`;

  return `${observationLabel(observation.label)}. ${confidence}. ${STUDY_TEXT.observationNeedsReview}. ${action}.`;
}

function ObservationDetail({ observation }: { readonly observation: EcgObservation }) {
  const theme = useTheme();

  return (
    <View style={styles.detail}>
      <Text style={[type.small, { color: theme.textHigh }]}>
        {STUDY_TEXT.observationScore}: {scoreOf(observation)}
      </Text>
      <Text style={[type.small, { color: theme.textLow }]}>{STUDY_TEXT.observationScoreNote}</Text>
      <Text style={[type.small, { color: theme.textLow }]}>{thresholdNote(observation)}</Text>
    </View>
  );
}

function thresholdNote(observation: EcgObservation): string {
  if (observation.aboveThreshold === null) {
    return STUDY_TEXT.observationNoThreshold;
  }

  return observation.aboveThreshold
    ? STUDY_TEXT.observationAboveThreshold
    : STUDY_TEXT.observationBelowThreshold;
}

const styles = StyleSheet.create({
  divided: { borderTopWidth: size.hairline },
  row: {
    minHeight: size.touchTarget,
    paddingHorizontal: gap.lg,
    paddingVertical: inset.tile,
    gap: gap.sm,
  },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: gap.md },
  label: { flex: 1 },
  detail: { gap: gap.xs, marginTop: gap.xs },
});
