import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Scale } from '@/components/ui/Rating';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader, ScreenTitle } from '@/components/ui/ScreenHeader';
import { InlineMessage } from '@/components/ui/SectionHeader';
import { TRIAL_SURVEY_TEXT as T } from '@/constants/trialText';
import { useTheme } from '@/design/theme';
import { gap, layout } from '@/design/tokens';
import { type } from '@/design/type';
import {
  answerFor,
  missingQuestions,
  surveyPages,
  withAnswer,
  type SurveyPage,
} from '@/trial/surveyPaging';
import { sendSurvey, TRIAL_FAILURE_TEXT } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';

/**
 * Cuestionario final, UNA PREGUNTA POR PANTALLA: SUS (Brooke, 1996), cuatro
 * preguntas de confianza adaptadas de Jian, Bisantz y Drury (2000) y un
 * comentario libre al final.
 *
 * Antes iban todas en una sola pantalla larga. Paginado, cada frase se lee con
 * calma y la escala queda siempre al alcance del pulgar. Las respuestas y el
 * envio son los mismos: dos listas y el comentario, en una sola peticion al
 * terminar. Los textos vienen del servidor, para que la app y el analisis usen
 * exactamente las mismas frases.
 *
 * @returns La pantalla.
 */
export function TrialSurveyScreen() {
  const router = useRouter();
  const survey = useSurvey();
  const page = survey.pages[survey.at] ?? { kind: 'comment' };
  const back = survey.at === 0 ? () => router.back() : survey.previous;

  return (
    <Screen
      header={<ScreenHeader onBack={back} label={T.counter(survey.at + 1, survey.pages.length)} />}
      foot={<SurveyFoot page={page} survey={survey} />}
    >
      <ProgressBar value={(survey.at + 1) / survey.pages.length} />
      <InlineMessage text={survey.error} />
      {page.kind === 'comment' ? (
        <CommentPage value={survey.comment} onChange={survey.setComment} />
      ) : (
        <QuestionPage
          text={survey.textFor(page)}
          value={survey.answer(page)}
          onChange={(v) => survey.setAnswer(page, v)}
        />
      )}
    </Screen>
  );
}

type Survey = ReturnType<typeof useSurvey>;

function SurveyFoot({ page, survey }: { readonly page: SurveyPage; readonly survey: Survey }) {
  if (page.kind === 'comment') {
    return <Button label={T.send} busy={survey.busy} onPress={() => void survey.submit()} />;
  }
  return <Button label={T.next} disabled={survey.answer(page) === null} onPress={survey.next} />;
}

/**
 * Estado del cuestionario: pagina actual, respuestas y envio.
 *
 * @returns Lo que necesita la pantalla.
 */
function useSurvey() {
  const state = useTrial((s) => s.state);
  const susItems = state?.susItems ?? [];
  const trustItems = state?.trustItems ?? [];
  const [sus, setSus] = useState<(number | null)[]>(susItems.map(() => null));
  const [trust, setTrust] = useState<(number | null)[]>(trustItems.map(() => null));
  const [comment, setComment] = useState('');
  const [at, setAt] = useState(0);
  const pages = surveyPages(susItems.length, trustItems.length);
  const send = useSend(sus, trust, comment);

  const setAnswer = (page: SurveyPage, value: number) => {
    if (page.kind === 'sus') setSus((prev) => withAnswer(prev, page.index, value));
    if (page.kind === 'trust') setTrust((prev) => withAnswer(prev, page.index, value));
  };

  return {
    pages,
    at,
    next: () => setAt((i) => Math.min(i + 1, pages.length - 1)),
    previous: () => setAt((i) => Math.max(i - 1, 0)),
    answer: (page: SurveyPage) => answerFor(page, sus, trust),
    setAnswer,
    textFor: (page: SurveyPage) => questionText(page, susItems, trustItems),
    comment,
    setComment,
    ...send,
  };
}

/** Frase de una pagina, tal como la mando el servidor. */
function questionText(
  page: SurveyPage,
  susItems: readonly string[],
  trustItems: readonly string[],
): string {
  if (page.kind === 'comment') return '';
  return (page.kind === 'sus' ? susItems : trustItems)[page.index] ?? '';
}

/** Envio de todas las respuestas juntas, como antes del paginado. */
function useSend(sus: (number | null)[], trust: (number | null)[], comment: string) {
  const router = useRouter();
  const setTrial = useTrial((s) => s.set);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const missing = missingQuestions(sus, trust);
    if (missing.length > 0) {
      setError(T.missing(missing));
      return;
    }
    setBusy(true);
    const result = await sendSurvey(sus as number[], trust as number[], comment);
    setBusy(false);
    if (!result.ok) {
      setError(TRIAL_FAILURE_TEXT[result.reason]);
      return;
    }
    setTrial(result.value);
    router.replace('/trial');
  };
  return { submit, busy, error };
}

interface QuestionProps {
  readonly text: string;
  readonly value: number | null;
  readonly onChange: (value: number) => void;
}

function QuestionPage({ text, value, onChange }: QuestionProps) {
  const theme = useTheme();
  return (
    <View>
      <Text
        accessibilityRole="header"
        style={[type.question, styles.question, { color: theme.textHigh }]}
      >
        {text}
      </Text>
      <View style={styles.scale}>
        <Scale
          value={value}
          onChange={onChange}
          lowLabel={T.low}
          highLabel={T.high}
          accessibilityLabel={T.scale}
        />
      </View>
    </View>
  );
}

function CommentPage({
  value,
  onChange,
}: {
  readonly value: string;
  readonly onChange: (v: string) => void;
}) {
  return (
    <View style={styles.comment}>
      <ScreenTitle title={T.commentTitle} subtitle={T.commentHint} />
      <FormField
        kind="text"
        label={T.commentLabel}
        value={value}
        onChangeText={onChange}
        placeholder={T.commentPlaceholder}
        multiline
      />
    </View>
  );
}

const styles = StyleSheet.create({
  question: { marginTop: layout.sectionTop + gap.md },
  scale: { marginTop: layout.sectionTop + gap.md },
  comment: { marginTop: layout.sectionTop, gap: gap.xl },
});
