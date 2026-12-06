import { StyleSheet, Text, View } from 'react-native';

import type { Session } from '@/auth/AuthService';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { PROFILE_TEXT } from '@/constants/shellText';
import { useTheme } from '@/design/theme';
import { gap, inset } from '@/design/tokens';
import { type } from '@/design/type';
import { displayNameFrom } from '@/shell/greeting';

/**
 * Tarjeta de identidad del perfil: inicial en un cuadrado de vidrio, nombre,
 * tipo de uso y correo.
 *
 * @param props Sesion activa.
 * @returns La tarjeta.
 */
export function ProfileIdentity({ session }: { readonly session: Session | null }) {
  const theme = useTheme();
  const name = displayNameFrom(session);
  const email =
    session === null || session.email === '' ? PROFILE_TEXT.emailMissing : session.email;
  const role =
    session?.role === 'student' ? PROFILE_TEXT.roleStudent : PROFILE_TEXT.roleProfessional;

  return (
    <Card accessibilityLabel={[name, role, email].filter(Boolean).join('. ')} style={styles.card}>
      <Avatar name={name ?? email} large />
      <View style={styles.text}>
        {name === null ? null : (
          <Text style={[type.cardTitle, { color: theme.textHigh }]} numberOfLines={1}>
            {name}
          </Text>
        )}
        <Text style={[type.small, { color: theme.textLow }]}>{role}</Text>
        <Text
          style={[type.small, { color: theme.textLow }]}
          numberOfLines={1}
          ellipsizeMode="middle"
        >
          {email}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: inset.tile, padding: gap.lg },
  text: { flex: 1, gap: inset.hair },
});
