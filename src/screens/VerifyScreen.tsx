import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { authService } from '@/auth/service';
import { useAuthAction } from '@/auth/useAuthAction';
import { useEnterApp } from '@/auth/useEnterApp';
import { AuthLink } from '@/components/AuthLink';
import { AuthScreenLayout } from '@/components/AuthScreenLayout';
import { ErrorNotice } from '@/components/ErrorNotice';
import { SubmitButton } from '@/components/SubmitButton';
import { FormField } from '@/components/ui/FormField';
import { VERIFY_TEXT } from '@/constants/authText';

/**
 * Verificar el codigo de seis digitos enviado al correo.
 *
 * @returns La pantalla.
 */
export function VerifyScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const enterApp = useEnterApp();
  const { isBusy, failureReason, run } = useAuthAction();
  const [code, setCode] = useState('');

  const submit = () => run(() => authService.verifyCode({ email, code }), enterApp);

  const resend = () =>
    run(
      () => authService.requestPasswordReset(email),
      () => setCode(''),
    );

  return (
    <AuthScreenLayout
      title={VERIFY_TEXT.title}
      subtitle={`${VERIFY_TEXT.bodyPrefix} ${email ?? ''}`}
      onBack={() => router.back()}
      footer={<SubmitButton label={VERIFY_TEXT.submit} onPress={submit} isBusy={isBusy} />}
    >
      <ErrorNotice reason={failureReason} />
      <FormField kind="code" label={VERIFY_TEXT.code} value={code} onChangeText={setCode} />
      <AuthLink label={VERIFY_TEXT.resend} onPress={resend} disabled={isBusy} />
    </AuthScreenLayout>
  );
}
