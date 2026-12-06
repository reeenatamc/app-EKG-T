import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useSession } from '@/auth/session';
import { AuthScreenLayout } from '@/components/AuthScreenLayout';
import { FormField } from '@/components/ui/FormField';
import { SubmitButton } from '@/components/SubmitButton';
import { useTheme } from '@/design/theme';
import { gap } from '@/design/tokens';
import { type } from '@/design/type';
import { joinTrial, TRIAL_FAILURE_TEXT, type Experience } from '@/trial/trialApi';
import { useTrial } from '@/trial/trialStore';
import { ChoiceRow } from '@/trial/TrialUi';

/**
 * Registro para la prueba de uso.
 *
 * Una sola pantalla y sin codigo por correo: nombre, correo, contrasena, el
 * codigo de la prueba que da el facilitador, tres datos del participante y el
 * consentimiento. Al terminar entra directo a «Mis hojas».
 */
export function TrialJoinScreen() {
  const router = useRouter();
  const theme = useTheme();
  const openSession = useSession((s) => s.open);
  const setTrial = useTrial((s) => s.set);
  const [code, setCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [program, setProgram] = useState('');
  const [experience, setExperience] = useState<Experience | null>(null);
  const [usedAi, setUsedAi] = useState<boolean | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (
      !code.trim() ||
      !fullName.trim() ||
      !email.trim() ||
      password.length < 8 ||
      !experience ||
      usedAi === null
    ) {
      setError('Completa todos los campos. La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (!consent) {
      setError('Para participar tienes que aceptar el consentimiento.');
      return;
    }
    setBusy(true);
    setError(null);
    const result = await joinTrial({
      code: code.trim(),
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      program: program.trim(),
      ecgExperience: experience,
      usedAiApps: usedAi,
      consent,
    });
    setBusy(false);
    if (!result.ok) {
      setError(TRIAL_FAILURE_TEXT[result.reason]);
      return;
    }
    setTrial(result.value.trial);
    openSession(result.value.session);
    router.replace('/trial');
  };

  return (
    <AuthScreenLayout
      title="Participar en la prueba"
      eyebrow="Modo prueba"
      onBack={() => router.back()}
      footer={
        <SubmitButton label="Entrar a la prueba" onPress={() => void submit()} isBusy={busy} />
      }
    >
      {error ? (
        <Text style={[type.body, { color: theme.textHigh }, styles.error]}>{error}</Text>
      ) : null}
      <FormField
        kind="text"
        label="Código de la prueba"
        value={code}
        onChangeText={setCode}
        hint="Te lo da el facilitador, por ejemplo PRUEBA-UTPL"
      />
      <FormField
        kind="text"
        label="Nombre y apellido"
        value={fullName}
        onChangeText={setFullName}
      />
      <FormField kind="email" label="Correo" value={email} onChangeText={setEmail} />
      <FormField
        kind="newPassword"
        label="Contraseña (mínimo 8 caracteres)"
        value={password}
        onChangeText={setPassword}
      />
      <FormField
        kind="text"
        label="Carrera y semestre"
        value={program}
        onChangeText={setProgram}
        hint="Por ejemplo: Medicina, 8.º ciclo"
      />

      <View style={styles.block}>
        <Text style={[type.body, { color: theme.textHigh }]}>
          ¿Cuántas veces has leído un electrocardiograma?
        </Text>
        <ChoiceRow
          options={[
            { value: 'never', label: 'Nunca' },
            { value: 'few', label: 'Pocas veces' },
            { value: 'often', label: 'Seguido' },
          ]}
          value={experience}
          onChange={setExperience}
        />
      </View>

      <View style={styles.block}>
        <Text style={[type.body, { color: theme.textHigh }]}>
          ¿Has usado apps con inteligencia artificial?
        </Text>
        <ChoiceRow
          options={[
            { value: true, label: 'Sí' },
            { value: false, label: 'No' },
          ]}
          value={usedAi}
          onChange={setUsedAi}
        />
      </View>

      <View style={styles.block}>
        <Text style={[type.caption, { color: theme.textLow }]}>
          Participas de forma voluntaria en la evaluación de EKG Reader, un prototipo de tesis de la
          UTPL. Vas a fotografiar electrocardiogramas impresos de una base pública y anónima; no se
          usan datos de pacientes ni tuyos más allá de tu nombre y tus respuestas, que se guardan
          solo para la investigación. Puedes dejar la prueba cuando quieras.
        </Text>
        <ChoiceRow
          options={[{ value: true, label: 'Acepto participar' }]}
          value={consent ? true : null}
          onChange={() => setConsent(!consent)}
        />
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  block: { gap: gap.sm, paddingTop: gap.sm },
  error: { paddingBottom: gap.sm },
});
