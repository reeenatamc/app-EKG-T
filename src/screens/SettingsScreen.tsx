import { AccessibilitySettingsSection } from '@/components/AccessibilitySettingsSection';
import { AppearanceSettingsSection } from '@/components/AppearanceSettingsSection';
import { ClinicalSettingsSection } from '@/components/ClinicalSettingsSection';
import { GroupedLinkRow, GroupedList } from '@/components/GroupedList';
import { Notice } from '@/components/Notice';
import { SettingsSection } from '@/components/SettingsSection';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader, ScreenTitle } from '@/components/ui/ScreenHeader';
import { SETTINGS_TEXT } from '@/constants/shellText';
import { useGoBack } from '@/shell/useGoBack';
import { useSignOut } from '@/shell/useSignOut';

/**
 * Ajustes: apariencia, accesibilidad, clinico, idioma y cuenta.
 *
 * Se abre desde Perfil, asi que lleva volver en la cabecera y la etiqueta a la
 * derecha, como el resto de pantallas apiladas.
 *
 * @returns La pantalla.
 */
export function SettingsScreen() {
  const { hasPending, signOut } = useSignOut();
  const goBack = useGoBack('/profile');

  return (
    <Screen header={<ScreenHeader onBack={goBack} label={SETTINGS_TEXT.title} />}>
      <ScreenTitle title={SETTINGS_TEXT.title} />
      <AppearanceSettingsSection />
      <AccessibilitySettingsSection />
      <ClinicalSettingsSection />

      <SettingsSection title={SETTINGS_TEXT.accountSection}>
        {hasPending ? (
          <Notice
            title={SETTINGS_TEXT.pendingOnSignOut.title}
            action={SETTINGS_TEXT.pendingOnSignOut.action}
          />
        ) : null}
        <GroupedList>
          <GroupedLinkRow
            label={SETTINGS_TEXT.signOut}
            onPress={signOut}
            leadsSomewhere={false}
            danger
          />
        </GroupedList>
      </SettingsSection>
    </Screen>
  );
}
