import { useIsFocused, usePathname, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CaptureTab, TabBarItem } from '@/components/TabBarItem';
import { glassShadow } from '@/design/elevation';
import { GlassChrome } from '@/design/Glass';
import { useTheme } from '@/design/theme';
import { control, gap, layout, shape } from '@/design/tokens';
import { slotForPath, TAB_ITEMS } from '@/shell/tabBar';
import { useTabMotion } from '@/shell/TabMotionProvider';

/**
 * Barra de pestanas flotante: rectangulo de vidrio de radio 22, a 16 puntos de
 * los lados y por encima de la barra de gestos.
 *
 * Inicio, Historial y Perfil son pestanas; en medio, Capturar es un boton
 * solido que abre la camara. Sin burbuja de seleccion: la pestana activa se
 * distingue por la tinta, las demas van en gris.
 *
 * SE MONTA DESDE LA PANTALLA, no desde el navegador, por la prop `chrome` de
 * `Background`: solo asi queda encima del objetivo de desenfoque y el vidrio
 * desenfoca algo (D-18). Lee la ruta activa en vez de recibir props del router.
 *
 * @returns La barra.
 */
export function AppTabBar() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isFocused = useIsFocused();
  const active = slotForPath(usePathname());
  const press = useTabPress();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.slot, glassShadow(theme.mode), { bottom: insets.bottom + gap.sm }]}
    >
      <GlassChrome visible={isFocused} cornerRadius={shape.tabBar}>
        <TabRow active={active} onPress={press} />
      </GlassChrome>
    </View>
  );
}

type TabItem = (typeof TAB_ITEMS)[number];

interface TabRowProps {
  readonly active: number | null;
  readonly onPress: (item: TabItem, index: number) => void;
}

function TabRow({ active, onPress }: TabRowProps) {
  return (
    <View accessibilityRole="tablist" style={styles.row}>
      {TAB_ITEMS.map((item, index) =>
        item.route === null ? (
          <CaptureTab key={item.icon} label={item.label} onPress={() => onPress(item, index)} />
        ) : (
          <TabBarItem
            key={item.icon}
            label={item.label}
            icon={item.icon}
            isActive={index === active}
            onPress={() => onPress(item, index)}
          />
        ),
      )}
    </View>
  );
}

function useTabPress(): (item: TabItem, index: number) => void {
  const router = useRouter();
  const { moveTo } = useTabMotion();

  return (item, index) => {
    if (item.route === null) {
      router.push('/capture');
      return;
    }
    moveTo(index);
    router.navigate(item.route);
  };
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    left: layout.tabInset,
    right: layout.tabInset,
    borderRadius: shape.tabBar,
  },
  row: {
    minHeight: control.tabBar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: gap.sm,
  },
});
