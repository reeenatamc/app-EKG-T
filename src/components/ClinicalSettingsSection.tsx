import { GroupedInfoRow, GroupedList } from '@/components/GroupedList';
import { SegmentedControl, type SegmentedOption } from '@/components/SegmentedControl';
import { SettingsSection } from '@/components/SettingsSection';
import { Note } from '@/components/ui/SectionHeader';
import { SETTINGS_TEXT } from '@/constants/shellText';
import { useSettings, type ElectrodeStandard } from '@/state/settings';

/** Los dos codigos de color de electrodos. */
export const ELECTRODE_OPTIONS: readonly SegmentedOption<ElectrodeStandard>[] = [
  { value: 'AHA', label: 'AHA' },
  { value: 'IEC', label: 'IEC' },
];

/**
 * Clinico: el estandar de electrodos con su aviso, y el idioma.
 *
 * @returns Las dos secciones.
 */
export function ClinicalSettingsSection() {
  const electrodeStandard = useSettings((state) => state.electrodeStandard);
  const setElectrodeStandard = useSettings((state) => state.setElectrodeStandard);

  return (
    <>
      <SettingsSection title={`${SETTINGS_TEXT.clinicalSection} · ${SETTINGS_TEXT.electrodeLabel}`}>
        <SegmentedControl
          options={ELECTRODE_OPTIONS}
          value={electrodeStandard}
          onChange={setElectrodeStandard}
          accessibilityLabel={SETTINGS_TEXT.electrodeLabel}
        />
        <Note text={SETTINGS_TEXT.electrodeHint} />
      </SettingsSection>
      <SettingsSection title={SETTINGS_TEXT.languageLabel}>
        <GroupedList>
          <GroupedInfoRow label={SETTINGS_TEXT.languageLabel} value={SETTINGS_TEXT.languageValue} />
        </GroupedList>
        <Note text={SETTINGS_TEXT.languageNote} />
      </SettingsSection>
    </>
  );
}
