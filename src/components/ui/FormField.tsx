import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { FORM_TEXT } from '@/constants/uiText';
import { useReducedTransparency } from '@/design/a11y';
import { useTheme, type Theme } from '@/design/theme';
import { control, gap, inset, shape, size } from '@/design/tokens';
import { type } from '@/design/type';

export type FormFieldKind = 'email' | 'password' | 'newPassword' | 'code' | 'text';

type InputBehaviour = Pick<
  TextInputProps,
  | 'keyboardType'
  | 'autoComplete'
  | 'secureTextEntry'
  | 'maxLength'
  | 'textContentType'
  | 'autoCapitalize'
>;

const CODE_LENGTH = 6;

const BEHAVIOUR: Record<FormFieldKind, InputBehaviour> = {
  email: {
    keyboardType: 'email-address',
    autoComplete: 'email',
    textContentType: 'emailAddress',
    autoCapitalize: 'none',
  },
  password: { secureTextEntry: true, autoComplete: 'current-password', autoCapitalize: 'none' },
  newPassword: { secureTextEntry: true, autoComplete: 'new-password', autoCapitalize: 'none' },
  code: { keyboardType: 'number-pad', autoComplete: 'one-time-code', maxLength: CODE_LENGTH },
  text: { autoCapitalize: 'sentences' },
};

interface FormFieldProps {
  readonly kind: FormFieldKind;
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (value: string) => void;
  readonly hint?: string;
  readonly placeholder?: string;
  /** Texto con peso y espaciado, para un codigo como PRUEBA-UTPL. */
  readonly emphasis?: boolean;
  /** Texto de varias lineas, como un comentario libre. */
  readonly multiline?: boolean;
  /** Mayusculas automaticas; por defecto, las de su tipo. */
  readonly autoCapitalize?: TextInputProps['autoCapitalize'];
}

/**
 * Campo de formulario del rediseno: etiqueta pequena encima, caja de vidrio
 * fuerte de 54 de alto y radio 14, y una pista opcional debajo.
 *
 * El codigo de verificacion se dibuja como seis casillas sobre un campo oculto,
 * para que el teclado y el autocompletado del sistema sigan funcionando.
 *
 * @param props Tipo, etiqueta, valor y textos de apoyo.
 * @returns El campo.
 */
export function FormField(props: FormFieldProps) {
  if (props.kind === 'code') {
    return <CodeField {...props} />;
  }
  return <TextField {...props} />;
}

function TextField(props: FormFieldProps) {
  const { kind, label, value, onChangeText } = props;
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const isSecret = kind === 'password' || kind === 'newPassword';

  return (
    <FieldFrame label={label} hint={props.hint}>
      <View style={[styles.box, boxLook(theme, useReducedTransparency(), isFocused)]}>
        <TextInput
          {...BEHAVIOUR[kind]}
          secureTextEntry={isSecret && !isRevealed}
          autoCapitalize={props.autoCapitalize ?? BEHAVIOUR[kind].autoCapitalize}
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={props.placeholder}
          multiline={props.multiline}
          {...focusHandlers(setIsFocused)}
          placeholderTextColor={theme.textLow}
          style={[...inputStyle(props), { color: theme.textHigh }]}
        />
        {isSecret ? <RevealButton revealed={isRevealed} onToggle={setIsRevealed} /> : null}
      </View>
    </FieldFrame>
  );
}

/** Estilo del texto: con peso para un codigo, alto para un comentario. */
function inputStyle({ emphasis, multiline }: FormFieldProps) {
  return [
    emphasis ? styles.emphasis : type.text,
    styles.input,
    multiline ? styles.multiline : null,
  ];
}

/** Manejadores de foco que encienden y apagan el filo de tinta. */
function focusHandlers(setIsFocused: (focused: boolean) => void) {
  return { onFocus: () => setIsFocused(true), onBlur: () => setIsFocused(false) };
}

interface FieldFrameProps {
  readonly label: string;
  readonly hint?: string;
  readonly children: React.ReactNode;
}

/** Etiqueta encima y pista debajo de la caja de un campo. */
function FieldFrame({ label, hint, children }: FieldFrameProps) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[type.label, styles.label, { color: theme.textLow }]}>{label}</Text>
      {children}
      {hint === undefined ? null : (
        <Text style={[type.small, styles.label, { color: theme.textLow }]}>{hint}</Text>
      )}
    </View>
  );
}

function RevealButton({
  revealed,
  onToggle,
}: {
  readonly revealed: boolean;
  readonly onToggle: (revealed: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={revealed ? FORM_TEXT.hidePassword : FORM_TEXT.showPassword}
      onPress={() => onToggle(!revealed)}
      hitSlop={gap.sm}
      style={styles.reveal}
    >
      <Icon
        name="eye"
        color={revealed ? theme.textHigh : theme.textLow}
        size={control.icon - inset.hair}
      />
    </Pressable>
  );
}

/**
 * Relleno y filo de la caja de un campo o de una casilla.
 *
 * @param theme Tema en curso.
 * @param isFlat Transparencia reducida.
 * @param isActive Cierto con el foco puesto.
 * @returns El estilo.
 */
function boxLook(theme: Theme, isFlat: boolean, isActive: boolean) {
  return {
    backgroundColor: isFlat ? theme.solidStrong : theme.glassStrong,
    borderColor: isActive ? theme.textHigh : isFlat ? theme.line : theme.hairline,
    borderWidth: isActive ? control.focusRing : size.hairline,
  };
}

function CodeField({ label, value, onChangeText, hint }: FormFieldProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.field}>
      <View style={styles.codeRow}>
        <CodeCells value={value} isFocused={isFocused} />
        <TextInput
          {...BEHAVIOUR.code}
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          {...focusHandlers(setIsFocused)}
          autoFocus
          style={styles.hiddenInput}
        />
      </View>
      {hint === undefined ? null : (
        <Text style={[type.small, styles.center, { color: theme.textLow }]}>{hint}</Text>
      )}
    </View>
  );
}

/** Las seis casillas; la activa lleva el filo de tinta mientras hay foco. */
function CodeCells({ value, isFocused }: { readonly value: string; readonly isFocused: boolean }) {
  const theme = useTheme();
  const isFlat = useReducedTransparency();
  const digits = value.split('').slice(0, CODE_LENGTH);
  const activeIndex = Math.min(digits.length, CODE_LENGTH - 1);

  return Array.from({ length: CODE_LENGTH }, (_, index) => (
    <View
      key={index}
      style={[styles.cell, boxLook(theme, isFlat, isFocused && index === activeIndex)]}
    >
      <Text style={[type.digit, { color: theme.textHigh }]}>{digits[index] ?? ''}</Text>
    </View>
  ));
}

const styles = StyleSheet.create({
  field: { gap: gap.sm - inset.hair },
  label: { marginHorizontal: gap.xs },
  box: {
    minHeight: control.field,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: gap.lg,
    borderRadius: shape.field,
    borderCurve: 'continuous',
  },
  input: { flex: 1, minHeight: control.field - 2 * size.hairline, paddingVertical: gap.sm },
  multiline: { minHeight: control.field * 2, textAlignVertical: 'top', paddingTop: inset.tile },
  emphasis: { ...type.button, letterSpacing: 0.6 },
  reveal: { minHeight: size.touchTarget, justifyContent: 'center', paddingLeft: gap.sm },
  codeRow: { flexDirection: 'row', gap: gap.sm, position: 'relative', marginVertical: gap.sm },
  cell: {
    flex: 1,
    height: control.codeCell,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: shape.field,
    borderCurve: 'continuous',
  },
  hiddenInput: { ...StyleSheet.absoluteFill, opacity: 0.01, color: 'transparent' },
  center: { textAlign: 'center' },
});
