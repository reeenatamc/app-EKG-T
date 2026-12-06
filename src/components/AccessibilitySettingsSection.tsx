import { GroupedList, GroupedToggleRow } from '@/components/GroupedList';
import { SettingsSection } from '@/components/SettingsSection';
import { SETTINGS_TEXT } from '@/constants/shellText';
import { useSettings } from '@/state/settings';

/**
 * Accesibilidad: reducir transparencia, reducir movimiento y vibracion, en una
 * lista de vidrio con interruptores.
 *
 * Con «Reducir transparencia» el vidrio cae a superficies opacas, y con
 * «Reducir movimiento» se quitan las animaciones; los dos los leen las piezas
 * del rediseno, no cada pantalla.
 *
 * @returns La seccion.
 */
export function AccessibilitySettingsSection() {
  const settings = useSettings();

  return (
    <SettingsSection title={SETTINGS_TEXT.accessibilitySection}>
      <GroupedList>
        <GroupedToggleRow
          label={SETTINGS_TEXT.reduceTransparency}
          hint={SETTINGS_TEXT.reduceTransparencyHint}
          value={settings.reduceTransparency}
          onValueChange={settings.setReduceTransparency}
        />
        <GroupedToggleRow
          label={SETTINGS_TEXT.reduceMotion}
          hint={SETTINGS_TEXT.reduceMotionHint}
          value={settings.reduceMotion}
          onValueChange={settings.setReduceMotion}
        />
        <GroupedToggleRow
          label={SETTINGS_TEXT.haptics}
          hint={SETTINGS_TEXT.hapticsHint}
          value={settings.haptics}
          onValueChange={settings.setHaptics}
        />
      </GroupedList>
    </SettingsSection>
  );
}
