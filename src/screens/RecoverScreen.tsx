import { useRouter } from 'expo-router';
import { useState } from 'react';

import { authService } from '@/auth/service';
import { useAuthAction } from '@/auth/useAuthAction';
import { AuthLink } from '@/components/AuthLink';
import { AuthScreenLayout } from '@/components/AuthScreenLayout';
import { ErrorNotice } from '@/components/ErrorNotice';
import { SubmitButton } from '@/components/SubmitButton';
import { FormField } from '@/components/ui/FormField';
import { RECOVERY_TEXT } from '@/constants/authText';

/**
 * Recuperar el acceso: el correo, y se envia un codigo de seis digitos.
 *
 * @returns La pantalla.
 */
export function RecoverScreen() {
  const router = useRouter();
  const { isBusy, failureReason, run } = useAuthAction();
  const [email, setEmail] = useState('');

  const submit = () =>
    run(
      () => authService.requestPasswordReset(email),
      (pending) => router.push({ pathname: '/verify', params: { email: pending.email } }),
    );

  return (
    <AuthScreenLayout
      title={RECOVERY_TEXT.title}
      subtitle={RECOVERY_TEXT.body}
      onBack={() => router.back()}
      footer={<SubmitButton label={RECOVERY_TEXT.submit} onPress={submit} isBusy={isBusy} />}
    >
      <ErrorNotice reason={failureReason} />
      <FormField kind="email" label={RECOVERY_TEXT.email} value={email} onChangeText={setEmail} />
      <AuthLink label={RECOVERY_TEXT.toLogin} onPress={() => router.replace('/login')} />
    </AuthScreenLayout>
  );
}
