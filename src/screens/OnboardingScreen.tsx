import { StyleSheet, View } from 'react-native';

import { useOnboardingSteps } from '@/auth/useOnboardingSteps';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EcgArt } from '@/components/ui/EcgArt';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader, ScreenTitle } from '@/components/ui/ScreenHeader';
import { ONBOARDING_TEXT } from '@/constants/authText';
import { useTheme } from '@/design/theme';
import { control, gap, layout, radius, shape } from '@/design/tokens';
import type { EcgArtVariant } from '@/ecg/artPath';

/** Imagen de cada paso: el mismo papel, con un ritmo distinto para que cambie. */
const STEP_ART: readonly EcgArtVariant[] = ['normal', 'afib', 'wide'];

/**
 * Introduccion en tres pasos.
 *
 * Arriba, la barra de pasos y «Paso 1 de 3» como texto, que es lo que oye un
 * lector de pantalla; en medio, la hoja ilustrada; abajo, seguir o saltar.
 *
 * @returns La pantalla.
 */
export function OnboardingScreen() {
  const { step, stepIndex, stepCount, isLastStep, advance, skipToNotice } = useOnboardingSteps();

  return (
    <Screen
      header={
        <ScreenHeader
          left={<StepDots index={stepIndex} count={stepCount} />}
          label={ONBOARDING_TEXT.stepOf(stepIndex + 1, stepCount)}
        />
      }
      foot={<OnboardingFoot isLastStep={isLastStep} onNext={advance} onSkip={skipToNotice} />}
    >
      <Card style={styles.art}>
        <EcgArt
          variant={STEP_ART[stepIndex] ?? 'normal'}
          seed={stepIndex + 4}
          height={layout.onboardingArt}
          radius={shape.hero}
          beats={3}
          large
        />
      </Card>
      <View style={styles.text}>
        <ScreenTitle title={step?.title ?? ''} subtitle={step?.body ?? ''} />
      </View>
    </Screen>
  );
}

interface FootProps {
  readonly isLastStep: boolean;
  readonly onNext: () => void;
  readonly onSkip: () => void;
}

function OnboardingFoot({ isLastStep, onNext, onSkip }: FootProps) {
  return (
    <>
      <Button label={isLastStep ? ONBOARDING_TEXT.start : ONBOARDING_TEXT.next} onPress={onNext} />
      {isLastStep ? null : <Button label={ONBOARDING_TEXT.skip} variant="quiet" onPress={onSkip} />}
    </>
  );
}

/** Barra de pasos: la del paso actual, mas larga y en tinta. Es decorativa. */
function StepDots({ index, count }: { readonly index: number; readonly count: number }) {
  const theme = useTheme();
  return (
    <View
      style={styles.dots}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {Array.from({ length: count }, (_, k) => (
        <View
          key={k}
          style={[
            styles.dot,
            k === index ? styles.dotOn : null,
            { backgroundColor: k === index ? theme.textHigh : theme.mute },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  art: { padding: layout.onboardingPad, borderRadius: layout.onboardingRadius },
  text: { marginTop: layout.sectionTop },
  dots: { flexDirection: 'row', gap: gap.xs },
  dot: { width: control.stepDot, height: control.stepDotHeight, borderRadius: radius.pill },
  dotOn: { width: control.stepDotOn },
});
