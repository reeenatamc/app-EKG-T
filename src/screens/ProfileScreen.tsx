import { StyleSheet, Text } from 'react-native';

import { useSession } from '@/auth/session';
import { formatStudyDate } from '@/capture/studyDate';
import { useQueueHydrated, useUploadQueue } from '@/capture/uploadQueue';
import { GroupedInfoRow, GroupedLinkRow, GroupedList } from '@/components/GroupedList';
import { Notice } from '@/components/Notice';
import { ProfileIdentity } from '@/components/ProfileIdentity';
import { ProfilePreferences } from '@/components/ProfilePreferences';
import { SettingsSection } from '@/components/SettingsSection';
import { Screen } from '@/components/ui/Screen';
import { ScreenTitle } from '@/components/ui/ScreenHeader';
import { Note } from '@/components/ui/SectionHeader';
import { getAppEnvironment } from '@/config/env';
import { PROFILE_TEXT, SETTINGS_TEXT } from '@/constants/shellText';
import { useTheme } from '@/design/theme';
import { gap } from '@/design/tokens';
import { type } from '@/design/type';
import { useSignOut } from '@/shell/useSignOut';

/**
 * Perfil: identidad, actividad en este telefono, preferencias y cuenta.
 *
 * @returns La pantalla.
 */
export function ProfileScreen() {
  const session = useSession((state) => state.session);

  return (
    <Screen tabBar>
      <ScreenTitle title={PROFILE_TEXT.title} />
      <ProfileIdentity session={session} />
      <ProfileActivity />
      <ProfilePreferences />
      <ProfileAccount />
      <AppVersion />
    </Screen>
  );
}

function ProfileActivity() {
  const hasHydrated = useQueueHydrated();
  const studies = useUploadQueue((state) => state.studies);
  const last = studies[studies.length - 1];

  const lastValue =
    last === undefined ? PROFILE_TEXT.lastStudyNone : formatStudyDate(last.metadata.capturedAt);

  return (
    <SettingsSection title={PROFILE_TEXT.activitySection}>
      <GroupedList>
        <GroupedInfoRow
          label={PROFILE_TEXT.studiesLabel}
          value={hasHydrated ? String(studies.length) : ''}
          isFigure
        />
        <GroupedInfoRow
          label={PROFILE_TEXT.lastStudyLabel}
          value={hasHydrated ? lastValue : ''}
          isFigure={last !== undefined}
        />
      </GroupedList>
      <Note text={PROFILE_TEXT.activityNote} />
    </SettingsSection>
  );
}

function ProfileAccount() {
  const { hasPending, signOut } = useSignOut();

  return (
    <SettingsSection title={PROFILE_TEXT.accountSection}>
      {hasPending ? (
        <Notice
          title={SETTINGS_TEXT.pendingOnSignOut.title}
          action={SETTINGS_TEXT.pendingOnSignOut.action}
        />
      ) : null}
      <GroupedList>
        <GroupedLinkRow
          label={PROFILE_TEXT.signOut}
          onPress={signOut}
          leadsSomewhere={false}
          danger
        />
      </GroupedList>
    </SettingsSection>
  );
}

function AppVersion() {
  const theme = useTheme();
  const { name, version } = getAppEnvironment();

  return (
    <Text style={[type.small, styles.version, { color: theme.textLow }]}>
      {name} · {PROFILE_TEXT.version} {version}
    </Text>
  );
}

const styles = StyleSheet.create({
  version: { textAlign: 'center', marginTop: gap.lg },
});
