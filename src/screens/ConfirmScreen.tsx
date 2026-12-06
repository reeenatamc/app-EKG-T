import { useState } from 'react';
import { Image, StyleSheet, Text } from 'react-native';

import type { MountId } from '@/camera/mounts';
import { useQualityReport } from '@/camera/useQualityReport';
import type { PreparedImage } from '@/capture/prepareStudy';
import { normalizeAnonymousId, STANDARD_CALIBRATION, type Calibration } from '@/capture/study';
import { CalibrationFields } from '@/components/CalibrationFields';
import { MountPicker } from '@/components/MountPicker';
import { QualityReport } from '@/components/QualityReport';
import { SettingsSection } from '@/components/SettingsSection';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader, ScreenTitle } from '@/components/ui/ScreenHeader';
import { SwipeButton } from '@/components/ui/SwipeButton';
import { CONFIRM_TEXT } from '@/constants/captureText';
import { useTheme } from '@/design/theme';
import { gap, layout, shape } from '@/design/tokens';
import { type } from '@/design/type';

export interface StudyDraft {
  readonly mount: MountId;
  readonly calibration: Calibration;
  readonly anonymousId: string;
}

interface ConfirmScreenProps {
  readonly image: PreparedImage;
  readonly mount: MountId;
  readonly suggestedId: string;
  readonly onBack: () => void;
  readonly onSubmit: (draft: StudyDraft) => void;
}

/**
 * Ultima revision antes de enviar: la foto ya enderezada con su calidad, el
 * formato de la hoja, la calibracion y el identificador.
 *
 * Se envia deslizando, porque enviar a analizar es una accion que no conviene
 * hacer de un toque accidental. Volver lleva a las esquinas.
 *
 * @param props Imagen preparada, formato sugerido y acciones.
 * @returns La pantalla.
 */
export function ConfirmScreen({ image, mount, suggestedId, onBack, onSubmit }: ConfirmScreenProps) {
  const { findings, isAnalyzing } = useQualityReport(image.uri, image.width);
  const [draft, setDraft] = useState<StudyDraft>(() => initialDraft(mount, suggestedId));
  const canSubmit = draft.anonymousId.length > 0 && !isAnalyzing;

  return (
    <Screen
      header={<ScreenHeader onBack={onBack} label={CONFIRM_TEXT.label} />}
      foot={
        <SwipeButton
          label={CONFIRM_TEXT.submitSwipe}
          onConfirm={() => onSubmit(draft)}
          disabled={!canSubmit}
        />
      }
    >
      <ScreenTitle title={CONFIRM_TEXT.title} />
      <Card style={styles.photoCard}>
        <Image source={{ uri: image.uri }} style={styles.photo} resizeMode="contain" />
        <QualityReport findings={findings} isAnalyzing={isAnalyzing} />
      </Card>
      <StudyMetadataFields draft={draft} onChange={setDraft} />
    </Screen>
  );
}

function initialDraft(mount: MountId, anonymousId: string): StudyDraft {
  return { mount, calibration: STANDARD_CALIBRATION, anonymousId };
}

interface StudyMetadataFieldsProps {
  readonly draft: StudyDraft;
  readonly onChange: (draft: StudyDraft) => void;
}

function StudyMetadataFields({ draft, onChange }: StudyMetadataFieldsProps) {
  const theme = useTheme();

  return (
    <>
      <SettingsSection title={CONFIRM_TEXT.mountSection}>
        <Text style={[type.small, { color: theme.textLow }]}>{CONFIRM_TEXT.mountHint}</Text>
        <MountPicker value={draft.mount} onChange={(mount) => onChange({ ...draft, mount })} />
      </SettingsSection>

      <SettingsSection title={CONFIRM_TEXT.calibrationSection}>
        <Text style={[type.small, { color: theme.textLow }]}>{CONFIRM_TEXT.calibrationHint}</Text>
        <CalibrationFields
          value={draft.calibration}
          onChange={(calibration) => onChange({ ...draft, calibration })}
        />
      </SettingsSection>

      <SettingsSection title={CONFIRM_TEXT.identitySection}>
        <FormField
          kind="text"
          label={CONFIRM_TEXT.identityLabel}
          hint={CONFIRM_TEXT.identityHint}
          value={draft.anonymousId}
          onChangeText={(raw) => onChange({ ...draft, anonymousId: normalizeAnonymousId(raw) })}
          autoCapitalize="characters"
        />
      </SettingsSection>
    </>
  );
}

const styles = StyleSheet.create({
  photoCard: { marginTop: gap.lg, padding: gap.sm, gap: gap.xs },
  photo: { height: layout.reviewPhoto, borderRadius: shape.control, overflow: 'hidden' },
});
