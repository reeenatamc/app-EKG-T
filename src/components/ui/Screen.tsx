import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type RefreshControlProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTabBar } from '@/components/AppTabBar';
import { KeyboardLift } from '@/components/KeyboardLift';
import { Foot, FootVeil } from '@/components/ui/Foot';
import { Background } from '@/design/Background';
import { useTheme } from '@/design/theme';
import { gap, layout } from '@/design/tokens';
import { useTabBarClearance } from '@/shell/useTabBarClearance';

interface ScreenProps {
  readonly children: ReactNode;
  /** Fila de cabecera (`ScreenHeader`). Se desplaza con el contenido. */
  readonly header?: ReactNode;
  /** Accion principal en la barra de vidrio inferior. */
  readonly foot?: ReactNode;
  /** Monta la barra de pestanas flotante. Solo las tres pestanas. */
  readonly tabBar?: boolean;
  /** Falso para contenido que gestiona su propio desplazamiento, como una lista. */
  readonly scroll?: boolean;
  readonly refreshControl?: React.ReactElement<RefreshControlProps>;
}

/**
 * Pantalla del rediseno: fondo con brillo, zonas seguras, desplazamiento y pie.
 *
 * NADA PASA POR DEBAJO DE LA HORA. El area desplazable empieza donde acaba la
 * barra de notificaciones, en vez de rellenarse desde el borde: el fondo sigue
 * llegando arriba del todo, pero el texto nunca cruza los iconos del sistema.
 * Por abajo, el contenido deja sitio al pie o a la barra de pestanas y a la
 * barra de gestos.
 *
 * El teclado empuja la pantalla entera, pie incluido, para que la accion
 * principal siga a la vista mientras se escribe.
 *
 * @param props Contenido, cabecera, pie y opciones.
 * @returns La pantalla.
 */
export function Screen({
  children,
  header,
  foot,
  tabBar = false,
  scroll = true,
  refreshControl,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const [footHeight, setFootHeight] = useState(0);
  const tabClearance = useTabBarClearance();
  const bottom = bottomRoom(foot !== undefined, tabBar, footHeight, tabClearance) + insets.bottom;
  const theme = useTheme();
  const tabVeil = { height: insets.bottom + tabClearance * 0.6, color: theme.groundBottom };
  const chrome = chromeFor(foot, tabBar, setFootHeight, tabVeil);

  return (
    <KeyboardLift>
      <Background chrome={chrome}>
        <View style={[styles.area, { marginTop: insets.top }]}>
          <ScreenBody scroll={scroll} bottom={bottom} refreshControl={refreshControl}>
            {header}
            {children}
          </ScreenBody>
        </View>
      </Background>
    </KeyboardLift>
  );
}

interface BodyProps {
  readonly children: ReactNode;
  readonly scroll: boolean;
  readonly bottom: number;
  readonly refreshControl?: ScreenProps['refreshControl'];
}

function ScreenBody({ children, scroll, bottom, refreshControl }: BodyProps) {
  if (!scroll) {
    return <View style={[styles.content, styles.area, { paddingBottom: bottom }]}>{children}</View>;
  }
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      refreshControl={refreshControl}
      contentContainerStyle={[styles.content, { paddingBottom: bottom }]}
    >
      {children}
    </ScrollView>
  );
}

/**
 * Sitio que el contenido deja libre abajo, sin contar la barra de gestos.
 *
 * @returns Puntos de relleno inferior.
 */
function bottomRoom(hasFoot: boolean, tabBar: boolean, footHeight: number, tabClearance: number) {
  if (hasFoot) {
    return footHeight + layout.footInset + gap.lg;
  }
  return tabBar ? tabClearance : gap.xl;
}

function chromeFor(
  foot: ReactNode,
  tabBar: boolean,
  onHeight: (h: number) => void,
  veil: { readonly height: number; readonly color: string },
) {
  if (foot !== undefined) {
    return <Foot onHeight={onHeight}>{foot}</Foot>;
  }
  if (!tabBar) {
    return undefined;
  }
  // El mismo velo que el pie: sin el, el texto que se desplaza asomaba entre la
  // barra de pestanas y los botones del sistema.
  return (
    <>
      <FootVeil height={veil.height} color={veil.color} />
      <AppTabBar />
    </>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1 },
  content: { paddingHorizontal: layout.screen, paddingTop: gap.sm },
});
