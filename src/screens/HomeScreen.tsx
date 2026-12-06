import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { useSession } from '@/auth/session';
import type { QueuedStudy } from '@/capture/study';
import { studyCounts } from '@/capture/studyState';
import { useQueueHydrated, useUploadQueue } from '@/capture/uploadQueue';
import { ClinicalDisclaimer } from '@/components/ClinicalDisclaimer';
import { HomeHero } from '@/components/HomeHero';
import { StudyListRow } from '@/components/StudyListRow';
import { StudySummary } from '@/components/StudySummary';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { ListGroup } from '@/components/ui/List';
import { Screen } from '@/components/ui/Screen';
import { Greeting, ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { HOME_TEXT } from '@/constants/shellText';
import { useTheme } from '@/design/theme';
import { layout } from '@/design/tokens';
import { type } from '@/design/type';
import { useAnalyses } from '@/ecg/analyses';
import { displayNameFrom, greetingFor, longDate } from '@/shell/greeting';
import { TrialBanner } from '@/trial/TrialBanner';

const RECENT_LIMIT = 3;

/**
 * Inicio: saludo en dos lineas con la fecha, la tarjeta de nueva captura, el
 * resumen por estado y los ultimos estudios.
 *
 * @returns La pantalla.
 */
export function HomeScreen() {
  const now = new Date();

  return (
    <Screen tabBar>
      <HomeHeader now={now} />
      <TrialBanner />
      <HomeHero />
      <HomeStudies />
      <ClinicalDisclaimer />
    </Screen>
  );
}

function HomeHeader({ now }: { readonly now: Date }) {
  const theme = useTheme();
  const session = useSession((state) => state.session);
  const name = displayNameFrom(session) ?? HOME_TEXT.accountFallback;

  return (
    <>
      <ScreenHeader
        left={<Greeting lead={`${greetingFor(now)},`} name={name} />}
        right={<Avatar name={name} />}
      />
      <Text style={[type.small, styles.date, { color: theme.textLow }]}>{longDate(now)}</Text>
    </>
  );
}

function HomeStudies() {
  const router = useRouter();
  const hasHydrated = useQueueHydrated();
  const studies = useUploadQueue((state) => state.studies);
  const byStudy = useAnalyses((state) => state.byStudy);
  const openHistory = () => router.navigate('/history');

  if (!hasHydrated) {
    return null;
  }

  return (
    <>
      {studies.length === 0 ? null : (
        <>
          <SectionHeader
            title={HOME_TEXT.summaryTitle}
            linkLabel={HOME_TEXT.summaryOpen}
            onLink={openHistory}
          />
          <StudySummary counts={studyCounts(studies, byStudy)} />
        </>
      )}
      <SectionHeader
        title={HOME_TEXT.recentTitle}
        linkLabel={studies.length > 0 ? HOME_TEXT.recentAll : undefined}
        onLink={openHistory}
      />
      <RecentStudies studies={studies} />
    </>
  );
}

function RecentStudies({ studies }: { readonly studies: readonly QueuedStudy[] }) {
  const theme = useTheme();
  const recent = studies.slice(-RECENT_LIMIT).reverse();

  if (recent.length === 0) {
    return (
      <Card>
        <Text style={[type.text, { color: theme.textLow }]}>{HOME_TEXT.recentEmpty}</Text>
      </Card>
    );
  }

  return (
    <ListGroup>
      {recent.map((study) => (
        <StudyListRow key={study.id} study={study} />
      ))}
    </ListGroup>
  );
}

const styles = StyleSheet.create({
  date: { marginTop: layout.dateTop, marginBottom: layout.dateBottom },
});
