import { useRouter } from 'expo-router';

import { THEME_OPTIONS } from '@/components/AppearanceSettingsSection';
import { GroupedLinkRow, GroupedList } from '@/components/GroupedList';
import { SettingsSection } from '@/components/SettingsSection';
import { PROFILE_TEXT, SETTINGS_TEXT } from '@/constants/shellText';
import { useSettings } from '@/state/settings';

/**
 * Preferencias en el perfil: el tema elegido y el acceso al resto de ajustes.
 *
 * Los controles viven todos en Ajustes; aqui se ve el valor y se llega a el en
 * un toque, como en la maqueta.
 *
 * @returns La seccion.
 */
export function ProfilePreferences() {
  const router = useRouter();
  const mode = useSettings((state) => state.mode);
  const theme = THEME_OPTIONS.find((option) => option.value === mode)?.label;
  const openSettings = () => router.push('/settings');

  return (
    <SettingsSection title={PROFILE_TEXT.preferencesSection}>
      <GroupedList>
        <GroupedLinkRow label={SETTINGS_TEXT.themeLabel} value={theme} onPress={openSettings} />
        <GroupedLinkRow
          label={PROFILE_TEXT.settingsAction}
          hint={PROFILE_TEXT.settingsHint}
          onPress={openSettings}
        />
      </GroupedList>
    </SettingsSection>
  );
}
