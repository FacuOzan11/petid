import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Animated,
  Pressable,
  Platform,
  type ViewStyle,
  type TextStyle,
  type TextInputProps,
} from 'react-native';
import { colors, spacing, radius, typography } from '../theme';

interface InputFieldProps extends TextInputProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
}

export function InputField({
  label,
  hint,
  error,
  required = false,
  style,
  onFocus,
  onBlur,
  value,
  ...props
}: InputFieldProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const hasValue = !!value;
  const floatAnim = useRef(new Animated.Value(hasValue ? 1 : 0)).current;

  // Sync animation when value is set externally (e.g. edit mode pre-fill)
  useEffect(() => {
    if (hasValue && !focused) {
      Animated.timing(floatAnim, {
        toValue: 1,
        duration: 0,
        useNativeDriver: false,
      }).start();
    }
  }, [hasValue]);

  const handleFocus = (e: any) => {
    setFocused(true);
    Animated.timing(floatAnim, {
      toValue: 1,
      duration: 160,
      useNativeDriver: false,
    }).start();
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setFocused(false);
    if (!value) {
      Animated.timing(floatAnim, {
        toValue: 0,
        duration: 160,
        useNativeDriver: false,
      }).start();
    }
    onBlur?.(e);
  };

  const labelTop = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 8],
  });

  const labelFontSize = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 11],
  });

  const borderColor = error
    ? colors.terra
    : focused
    ? colors.brown
    : colors.border;

  return (
    <View style={styles.wrapper}>
      <Pressable
        style={[
          styles.container,
          { borderColor },
          focused && styles.container_focused,
        ]}
        onPress={() => inputRef.current?.focus()}
      >
        {label && (
          <Animated.Text
            style={[
              styles.label,
              {
                top: labelTop,
                fontSize: labelFontSize,
                color: error
                  ? colors.terra
                  : focused
                  ? colors.brown
                  : colors.textMuted,
              },
            ]}
            numberOfLines={1}
          >
            {label}
            {required ? ' *' : ''}
          </Animated.Text>
        )}
        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            label ? styles.input_withLabel : null,
            style as TextStyle,
          ]}
          placeholderTextColor="transparent"
          value={value}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
      </Pressable>
      {(error || hint) && (
        <Text style={[styles.hint, error ? styles.hint_error : null]}>
          {error || hint}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing[1],
  } as ViewStyle,

  container: {
    height: 60,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing[4],
    justifyContent: 'center',
    position: 'relative',
  } as ViewStyle,

  container_focused: Platform.select({
    web: { boxShadow: `0 0 0 3px ${colors.brown}18` } as ViewStyle,
    default: {
      shadowColor: colors.brown,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 2,
    } as ViewStyle,
  }) as ViewStyle,

  label: {
    position: 'absolute',
    left: spacing[4],
    fontWeight: typography.weight.medium,
    letterSpacing: -0.1,
  } as TextStyle,

  input: {
    fontSize: typography.size.base,
    color: colors.textPrimary,
    paddingHorizontal: 0,
    height: '100%',
    letterSpacing: -0.2,
  } as TextStyle,

  input_withLabel: {
    paddingTop: 22,
    paddingBottom: 2,
  } as TextStyle,

  hint: {
    fontSize: typography.size.xs,
    color: colors.textMuted,
    paddingHorizontal: spacing[1],
    letterSpacing: -0.1,
  } as TextStyle,

  hint_error: {
    color: colors.terra,
  } as TextStyle,
});
