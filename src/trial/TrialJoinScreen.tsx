import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useSession } from '@/auth/session';
import { Checkbox } from '@/components/ui/Choice';
import { FormField } from '@/components/ui/FormField';
import { OptionGrid } from '@/components/ui/OptionGrid';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader, ScreenTitle } from '@/components/ui/ScreenHeader';
import { GroupLabel, InlineMessage } from '@/components/ui/SectionHeader';
import { SwipeButton } from '@/components/ui/SwipeButton';
import { TRIAL_JOIN_TEXT as T } from '@/constants/trialText';
import { useTheme } from '@/design/theme';
import { gap } from '@/design/tokens';
import { type } from '@/design/type';
import { joinTrial, TRIAL_FAILURE_TEXT, type Experience } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';

/** Lo que se escribe y se elige en el registro de la prueba. */
export interface JoinValues {
  readonly code: string;
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
  readonly program: string;
  readonly experience: Experience | null;
  readonly usedAi: boolean | null;
  readonly consent: boolean;
}

const EMPTY: JoinValues = {
  code: '',
  fullName: '',
  email: '',
  password: '',
  program: '',
  experience: null,
  usedAi: null,
  consent: false,
};

const MIN_PASSWORD = 8;

/**
 * Valida el registro antes de enviarlo.
 *
 * @param v Valores del formulario.
 * @returns El aviso que hay que mostrar, o null si se puede enviar.
 */
export function joinProblem(v: JoinValues): string | null {
  const blank = [v.code, v.fullName, v.email].some((text) => text.trim() === '');
  if (blank || v.password.length < MIN_PASSWORD || v.experience === null || v.usedAi === null) {
    return T.missing;
  }
  return v.consent ? null : T.noConsent;
}

/**
 * Registro para la prueba de uso.
 *
 * Una sola pantalla y sin codigo por correo: nombre, correo, contrasena, el
 * codigo de la prueba que da el facilitador, tres datos del participante y el
 * consentimiento. Se confirma deslizando, y al terminar entra directo a «Mis hojas».
 *
 * @returns La pantalla.
 */
export function TrialJoinScreen() {
  const router = useRouter();
  const form = useJoinForm();

  return (
    <Screen
      header={<ScreenHeader onBack={() => router.back()} label={T.label} />}
      foot={<SwipeButton label={T.submit} onConfirm={() => void form.submit()} busy={form.busy} />}
    >
      <ScreenTitle title={T.title} />
      <InlineMessage text={form.error} />
      <JoinFields values={form.values} set={form.set} />
      <JoinChoices values={form.values} set={form.set} />
    </Screen>
  );
}

type Setter = <K extends keyof JoinValues>(key: K) => (value: JoinValues[K]) => void;

function useJoinForm() {
  const router = useRouter();
  const openSession = useSession((s) => s.open);
  const setTrial = useTrial((s) => s.set);
  const [values, setValues] = useState<JoinValues>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set: Setter = (key) => (value) => setValues((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    const problem = joinProblem(values);
    setError(problem);
    if (problem !== null) return;
    setBusy(true);
    const result = await joinTrial(toInput(values));
    setBusy(false);
    if (!result.ok) {
      setError(TRIAL_FAILURE_TEXT[result.reason]);
      return;
    }
    setTrial(result.value.trial);
    openSession(result.value.session);
    router.replace('/trial');
  };

  return { values, set, submit, busy, error };
}

/** Lo que se manda al servidor, ya recortado. Solo se llama tras validar. */
function toInput(v: JoinValues) {
  return {
    code: v.code.trim(),
    fullName: v.fullName.trim(),
    email: v.email.trim(),
    password: v.password,
    program: v.program.trim(),
    ecgExperience: v.experience ?? 'never',
    usedAiApps: v.usedAi ?? false,
    consent: v.consent,
  };
}

interface PartProps {
  readonly values: JoinValues;
  readonly set: Setter;
}

type TextKey = 'code' | 'fullName' | 'email' | 'password' | 'program';

/** Los cinco campos de texto, en orden. Datos y no JSX repetido. */
const FIELDS: readonly {
  readonly key: TextKey;
  readonly kind: 'text' | 'email' | 'newPassword';
  readonly label: string;
  readonly hint?: string;
  readonly placeholder?: string;
  readonly autoCapitalize?: 'characters' | 'words';
}[] = [
  { key: 'code', kind: 'text', label: T.code, hint: T.codeHint, autoCapitalize: 'characters' },
  { key: 'fullName', kind: 'text', label: T.fullName, autoCapitalize: 'words' },
  { key: 'email', kind: 'email', label: T.email },
  { key: 'password', kind: 'newPassword', label: T.password, hint: T.passwordHint },
  { key: 'program', kind: 'text', label: T.program, placeholder: T.programPlaceholder },
];

function JoinFields({ values, set }: PartProps) {
  return (
    <View style={styles.fields}>
      {FIELDS.map(({ key, ...field }) => (
        <FormField
          key={key}
          {...field}
          value={values[key]}
          onChangeText={set(key)}
          emphasis={key === 'code'}
        />
      ))}
    </View>
  );
}

const EXPERIENCE = (['never', 'few', 'often'] as const).map((value) => ({
  value,
  label: T.experienceOptions[value],
}));
const YES_NO = [
  { value: true, label: T.yes },
  { value: false, label: T.no },
];

function JoinChoices({ values, set }: PartProps) {
  return (
    <>
      <GroupLabel text={T.experience} />
      <OptionGrid
        options={EXPERIENCE}
        value={values.experience}
        onChange={set('experience')}
        columns={3}
        accessibilityLabel={T.experience}
      />
      <GroupLabel text={T.usedAi} />
      <OptionGrid
        options={YES_NO}
        value={values.usedAi}
        onChange={set('usedAi')}
        accessibilityLabel={T.usedAi}
      />
      <Consent checked={values.consent} onToggle={() => set('consent')(!values.consent)} />
    </>
  );
}

function Consent({
  checked,
  onToggle,
}: {
  readonly checked: boolean;
  readonly onToggle: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.consent}>
      <Checkbox
        checked={checked}
        onToggle={onToggle}
        accessibilityLabel={`${T.consentLead} ${T.consent}`}
      >
        <Text style={[type.small, { color: theme.textLow }]}>
          <Text style={[type.label, { color: theme.textHigh }]}>{T.consentLead} </Text>
          {T.consent}
        </Text>
      </Checkbox>
    </View>
  );
}

const styles = StyleSheet.create({
  fields: { marginTop: gap.lg, gap: gap.md },
  consent: { marginTop: gap.xl },
});
