import { StyleSheet, Text, View } from 'react-native';

import type { QualityFinding } from '@/camera/quality';
import { Icon } from '@/components/ui/Icon';
import { ListGroup, ListRow } from '@/components/ui/List';
import { CONFIRM_TEXT, QUALITY_COPY } from '@/constants/captureText';
import { useTheme } from '@/design/theme';
import { control, gap, shape } from '@/design/tokens';
import { type } from '@/design/type';

interface QualityReportProps {
  readonly findings: readonly QualityFinding[];
  readonly isAnalyzing: boolean;
}

/**
 * Lo que dice la revision de calidad de la foto antes de enviarla.
 *
 * Si no hay nada, una linea con una marca: la foto sirve. Si hay avisos, uno
 * por fila con su motivo y que hacer, y una nota de que no bloquean el envio.
 *
 * @param props Hallazgos y si la revision sigue en marcha.
 * @returns El informe, o nada mientras se revisa.
 */
export function QualityReport({ findings, isAnalyzing }: QualityReportProps) {
  const theme = useTheme();

  if (isAnalyzing) {
    return null;
  }

  if (findings.length === 0) {
    return (
      <View style={styles.clean}>
        <View style={[styles.badge, { backgroundColor: theme.primary }]}>
          <Icon name="check" color={theme.onPrimary} size={control.iconSmall} />
        </View>
        <Text style={[type.text, styles.cleanText, { color: theme.textHigh }]}>
          {CONFIRM_TEXT.qualityClean}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      <ListGroup>
        {findings.map((finding) => (
          <FindingRow key={finding.issue} finding={finding} />
        ))}
      </ListGroup>
      <Text style={[type.small, { color: theme.textLow }]}>{CONFIRM_TEXT.qualityWarningNote}</Text>
    </View>
  );
}

function FindingRow({ finding }: { readonly finding: QualityFinding }) {
  const copy = QUALITY_COPY[finding.issue];
  return <ListRow title={copy.title} subtitle={`${copy.why} ${copy.action}`} />;
}

const styles = StyleSheet.create({
  clean: { flexDirection: 'row', alignItems: 'center', gap: gap.md, padding: gap.sm },
  badge: {
    width: control.badge,
    height: control.badge,
    borderRadius: shape.tag,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cleanText: { flex: 1 },
  list: { gap: gap.sm },
});
