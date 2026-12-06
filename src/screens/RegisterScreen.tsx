import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { UserRole } from '@/auth/AuthService';
import { authService } from '@/auth/service';
import { useAuthAction } from '@/auth/useAuthAction';
import { AuthLink } from '@/components/AuthLink';
import { AuthScreenLayout } from '@/components/AuthScreenLayout';
import { ErrorNotice } from '@/components/ErrorNotice';
import { SubmitButton } from '@/components/SubmitButton';
import { RadioTile } from '@/components/ui/Choice';
import { FormField } from '@/components/ui/FormField';
import { GroupLabel } from '@/components/ui/SectionHeader';
import { REGISTER_TEXT } from '@/constants/authText';
import { gap } from '@/design/tokens';

const ROLES: readonly {
  readonly value: UserRole;
  readonly title: string;
  readonly hint: string;
}[] = [
  {
    value: 'professional',
    title: REGISTER_TEXT.roleProfessional,
    hint: REGISTER_TEXT.roleProfessionalHint,
  },
  { value: 'student', title: REGISTER_TEXT.roleStudent, hint: REGISTER_TEXT.roleStudentHint },
];

/**
 * Registro: correo, contrasena y tipo de uso. Continua a la verificacion.
 *
 * @returns La pantalla.
 */
export function RegisterScreen() {
  const router = useRouter();
  const { email, setEmail, password, setPassword, role, setRole, submit, isBusy, failureReason } =
    useRegister();

  return (
    <AuthScreenLayout
      title={REGISTER_TEXT.title}
      onBack={() => router.back()}
      footer={<SubmitButton label={REGISTER_TEXT.submit} onPress={submit} isBusy={isBusy} />}
    >
      <ErrorNotice reason={failureReason} />
      <FormField kind="email" label={REGISTER_TEXT.email} value={email} onChangeText={setEmail} />
      <FormField
        kind="newPassword"
        label={REGISTER_TEXT.password}
        value={password}
        onChangeText={setPassword}
        hint={REGISTER_TEXT.passwordHint}
      />
      <RolePicker value={role} onChange={setRole} />
      <AuthLink label={REGISTER_TEXT.toLogin} onPress={() => router.replace('/login')} />
    </AuthScreenLayout>
  );
}

function useRegister() {
  const router = useRouter();
  const { isBusy, failureReason, run } = useAuthAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('professional');

  const submit = () =>
    run(
      () => authService.register({ email, password, role }),
      (pending) => router.push({ pathname: '/verify', params: { email: pending.email } }),
    );
  return { email, setEmail, password, setPassword, role, setRole, submit, isBusy, failureReason };
}

function RolePicker({
  value,
  onChange,
}: {
  readonly value: UserRole;
  readonly onChange: (r: UserRole) => void;
}) {
  return (
    <View>
      <GroupLabel text={REGISTER_TEXT.roleLabel} />
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={REGISTER_TEXT.roleLabel}
        style={styles.roles}
      >
        {ROLES.map((role) => (
          <RadioTile
            key={role.value}
            title={role.title}
            subtitle={role.hint}
            selected={role.value === value}
            onPress={() => onChange(role.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  roles: { gap: gap.sm },
});
