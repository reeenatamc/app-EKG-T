import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useBiometricUnlock } from '@/auth/useBiometricUnlock';
import { usePasswordFallback } from '@/auth/usePasswordFallback';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { ScreenTitle } from '@/components/ui/ScreenHeader';
import { UNLOCK_TEXT } from '@/constants/authText';
import { useTheme } from '@/design/theme';
import { control, gap, layout } from '@/design/tokens';
import { type } from '@/design/type';

/**
 * Desbloqueo con huella o rostro, con la contrasena como salida.
 *
 * @returns La pantalla.
 */
export function UnlockScreen() {
  const router = useRouter();
  const theme = useTheme();
  const enter = useCallback(() => router.replace('/home'), [router]);
  const { hasFailed, attempt } = useBiometricUnlock(enter);
  const fallBackToPassword = usePasswordFallback();

  return (
    <Screen
      foot={
        <>
          <Button label={UNLOCK_TEXT.unlock} onPress={attempt} />
          <Button label={UNLOCK_TEXT.usePassword} onPress={fallBackToPassword} variant="quiet" />
        </>
      }
    >
      <View style={styles.center}>
        <Card radius={layout.unlockRadius} style={styles.print}>
          <Icon name="fingerprint" color={theme.accent} size={control.unlockIcon} />
        </Card>
        <ScreenTitle title={UNLOCK_TEXT.title} subtitle={UNLOCK_TEXT.body} centered />
        {hasFailed ? (
          <Text style={[type.textStrong, styles.failed, { color: theme.textHigh }]}>
            {UNLOCK_TEXT.failed}. {UNLOCK_TEXT.failedAction}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingTop: layout.unlockTop },
  print: {
    width: layout.unlockBox,
    height: layout.unlockBox,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: gap.xl,
  },
  failed: { marginTop: gap.lg, textAlign: 'center' },
});
