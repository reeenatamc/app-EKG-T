import { StyleSheet, Text, View } from 'react-native';

import { useReducedTransparency } from '@/design/a11y';
import { useTheme } from '@/design/theme';
import { control, radius, shape, size } from '@/design/tokens';
import { type } from '@/design/type';

interface AvatarProps {
  /** Nombre del que se toma la inicial. */
  readonly name: string;
  /** `large` es la tarjeta del perfil: cuadrado redondeado de 56. */
  readonly large?: boolean;
}

/**
 * Inicial del usuario sobre vidrio, en carmin de detalle.
 *
 * Decorativa: el nombre ya esta escrito al lado, asi que no se anuncia.
 *
 * @param props Nombre y tamano.
 * @returns El avatar.
 */
export function Avatar({ name, large = false }: AvatarProps) {
  const theme = useTheme();
  const isFlat = useReducedTransparency();
  const side = large ? control.avatarLarge : control.avatar;
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.avatar,
        {
          width: side,
          height: side,
          borderRadius: large ? shape.tile : radius.pill,
          backgroundColor: isFlat ? theme.solidStrong : theme.glass,
          borderColor: isFlat ? theme.line : theme.hairline,
        },
      ]}
    >
      <Text style={[large ? type.cardTitle : type.button, { color: theme.accent }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: size.hairline,
    borderCurve: 'continuous',
  },
});
