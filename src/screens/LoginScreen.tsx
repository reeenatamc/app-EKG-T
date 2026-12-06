import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { authService } from '@/auth/service';
import { useAuthAction } from '@/auth/useAuthAction';
import { useEnterApp } from '@/auth/useEnterApp';
import { ErrorNotice } from '@/components/ErrorNotice';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Icon } from '@/components/ui/Icon';
import { ListGroup, ListRow } from '@/components/ui/List';
import { Screen } from '@/components/ui/Screen';
import { ScreenTitle } from '@/components/ui/ScreenHeader';
import { LOGIN_TEXT, SPLASH_TEXT } from '@/constants/authText';
import { useTheme } from '@/design/theme';
import { control, gap, layout, shape } from '@/design/tokens';
import { type } from '@/design/type';

/**
 * Inicio de sesion: marca, titular, dos campos, la accion y, debajo, crear
 * cuenta o entrar a una prueba con codigo.
 *
 * @returns La pantalla.
 */
export function LoginScreen() {
  return (
    <Screen>
      <Brand />
      <ScreenTitle title={LOGIN_TEXT.title} subtitle={LOGIN_TEXT.subtitle} />
      <LoginForm />
      <OtherWays />
    </Screen>
  );
}

function LoginForm() {
  const router = useRouter();
  const enterApp = useEnterApp();
  const { isBusy, failureReason, run } = useAuthAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = () => run(() => authService.signIn({ email, password }), enterApp);

  return (
    <View style={styles.form}>
      <ErrorNotice reason={failureReason} />
      <FormField kind="email" label={LOGIN_TEXT.email} value={email} onChangeText={setEmail} />
      <FormField
        kind="password"
        label={LOGIN_TEXT.password}
        value={password}
        onChangeText={setPassword}
      />
      <View style={styles.forgot}>
        <Button label={LOGIN_TEXT.forgot} variant="link" onPress={() => router.push('/recover')} />
      </View>
      <Button label={LOGIN_TEXT.submit} onPress={submit} busy={isBusy} />
    </View>
  );
}

/** Marca de la app: el latido en un cuadrado de tinta y el nombre al lado. */
function Brand() {
  const theme = useTheme();
  return (
    <View style={styles.brand} accessibilityRole="header">
      <View style={[styles.mark, { backgroundColor: theme.primary }]}>
        <Icon name="mark" color={theme.onPrimary} />
      </View>
      <Text style={[type.button, { color: theme.textHigh }]}>{SPLASH_TEXT.appName}</Text>
    </View>
  );
}

function OtherWays() {
  const router = useRouter();
  return (
    <View style={styles.other}>
      <ListGroup>
        <ListRow title={LOGIN_TEXT.toRegister} chevron onPress={() => router.push('/register')} />
        <ListRow
          title={LOGIN_TEXT.trialJoin}
          subtitle={LOGIN_TEXT.trialJoinHint}
          chevron
          onPress={() => router.push('/trial-join')}
        />
      </ListGroup>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
    marginTop: gap.lg,
    marginBottom: layout.sectionTop + gap.sm,
  },
  mark: {
    width: control.brandMark,
    height: control.brandMark,
    borderRadius: shape.thumb,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: { marginTop: layout.sectionTop, gap: gap.md },
  forgot: { alignItems: 'flex-end', marginTop: -gap.sm },
  other: { marginTop: layout.sectionTop + gap.xs },
});
