import { StyleSheet, View } from 'react-native';

import { MOUNTS, type MountId } from '@/camera/mounts';
import { RadioTile } from '@/components/ui/Choice';
import { MOUNT_COPY } from '@/constants/captureText';
import { gap } from '@/design/tokens';

interface MountPickerProps {
  readonly value: MountId;
  readonly onChange: (mount: MountId) => void;
}

/**
 * Formato de la hoja como tarjetas elegibles con radio y una linea de ayuda.
 *
 * @param props Formato elegido y cambio.
 * @returns La lista.
 */
export function MountPicker({ value, onChange }: MountPickerProps) {
  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {MOUNTS.map((mount) => (
        <RadioTile
          key={mount.id}
          title={MOUNT_COPY[mount.id].label}
          subtitle={MOUNT_COPY[mount.id].hint}
          selected={mount.id === value}
          onPress={() => onChange(mount.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: gap.sm },
});
