import { SegmentedControl, type SegmentedOption } from '@/components/SegmentedControl';
import { SettingsSection } from '@/components/SettingsSection';
import { SETTINGS_TEXT } from '@/constants/shellText';
import { useSettings, type ThemeMode } from '@/state/settings';

/** Opciones de tema. Nulo es seguir al sistema. */
export const THEME_OPTIONS: readonly SegmentedOption<ThemeMode | null>[] = [
  { value: null, label: SETTINGS_TEXT.themeSystem },
  { value: 'light', label: SETTINGS_TEXT.themeLight },
  { value: 'dark', label: SETTINGS_TEXT.themeDark },
];

/**
 * Apariencia: el tema en un segmentado rectangular de tres opciones.
 *
 * @returns La seccion.
 */
export function AppearanceSettingsSection() {
  const mode = useSettings((state) => state.mode);
  const setMode = useSettings((state) => state.setMode);

  return (
    <SettingsSection title={`${SETTINGS_TEXT.appearanceSection} · ${SETTINGS_TEXT.themeLabel}`}>
      <SegmentedControl
        options={THEME_OPTIONS}
        value={mode}
        onChange={setMode}
        accessibilityLabel={SETTINGS_TEXT.themeLabel}
      />
    </SettingsSection>
  );
}
