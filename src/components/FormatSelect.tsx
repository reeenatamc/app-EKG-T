import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MOUNTS, type MountId } from '@/camera/mounts';
import { Icon } from '@/components/ui/Icon';
import { CAMERA_TEXT, MOUNT_COPY } from '@/constants/captureText';
import { playHaptic } from '@/design/haptics';
import { cameraChrome, control, gap, inset, layout, scrim, shape, size } from '@/design/tokens';
import { type } from '@/design/type';

interface FormatSelectProps {
  readonly value: MountId;
  readonly onChange: (mount: MountId) => void;
}

/**
 * Selector del formato de la hoja sobre la camara: un solo boton rectangular de
 * vidrio con el formato actual y una flecha, que abre la lista completa.
 *
 * Sustituye a la fila de chips que se desplazaba de lado y tapaba el encuadre.
 *
 * @param props Formato actual y cambio.
 * @returns El selector.
 */
export function FormatSelect({ value, onChange }: FormatSelectProps) {
  const [open, setOpen] = useState(false);
  const copy = MOUNT_COPY[value];

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${CAMERA_TEXT.formatLabel}: ${copy.label}`}
        accessibilityHint={CAMERA_TEXT.formatHint}
        onPress={() => setOpen(true)}
        style={styles.button}
      >
        <Text numberOfLines={1} style={[type.textStrong, styles.ink]}>
          {copy.label}
        </Text>
        <Icon name="down" color={cameraChrome.ink} size={control.iconSmall} />
      </Pressable>
      <FormatList
        visible={open}
        value={value}
        onClose={() => setOpen(false)}
        onPick={(mount) => {
          playHaptic('selection');
          onChange(mount);
          setOpen(false);
        }}
      />
    </>
  );
}

interface FormatListProps {
  readonly visible: boolean;
  readonly value: MountId;
  readonly onClose: () => void;
  readonly onPick: (mount: MountId) => void;
}

function FormatList({ visible, value, onClose, onPick }: FormatListProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel={CAMERA_TEXT.formatClose}
        onPress={onClose}
        style={styles.backdrop}
      >
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={CAMERA_TEXT.formatLabel}
          style={[styles.sheet, { marginTop: insets.top + control.iconButton + gap.lg }]}
        >
          {MOUNTS.map((mount) => (
            <FormatRow
              key={mount.id}
              mount={mount.id}
              selected={mount.id === value}
              onPress={() => onPick(mount.id)}
            />
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

function FormatRow({
  mount,
  selected,
  onPress,
}: {
  readonly mount: MountId;
  readonly selected: boolean;
  readonly onPress: () => void;
}) {
  const copy = MOUNT_COPY[mount];
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${copy.label}. ${copy.hint}`}
      onPress={onPress}
      style={[styles.row, selected ? styles.rowOn : null]}
    >
      <View style={styles.rowText}>
        <Text style={[type.textStrong, styles.ink]}>{copy.label}</Text>
        <Text style={[type.small, styles.soft]}>{copy.hint}</Text>
      </View>
      {selected ? <Icon name="check" color={cameraChrome.ink} size={control.iconSmall} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: control.iconButton,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.sm,
    paddingHorizontal: inset.tile,
    borderRadius: shape.iconButton,
    borderCurve: 'continuous',
    borderWidth: size.hairline,
    borderColor: cameraChrome.border,
    backgroundColor: cameraChrome.glass,
    flexShrink: 1,
  },
  ink: { color: cameraChrome.ink },
  soft: { color: cameraChrome.inkSoft },
  backdrop: { flex: 1, backgroundColor: scrim.strong, paddingHorizontal: layout.tabInset },
  sheet: {
    borderRadius: shape.card,
    borderCurve: 'continuous',
    borderWidth: size.hairline,
    borderColor: cameraChrome.barBorder,
    backgroundColor: cameraChrome.sheet,
    padding: gap.sm,
    gap: gap.xs,
  },
  row: {
    minHeight: size.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
    paddingVertical: gap.md,
    paddingHorizontal: gap.md,
    borderRadius: shape.field,
  },
  rowOn: { backgroundColor: cameraChrome.glass },
  rowText: { flex: 1, gap: inset.hair },
});
