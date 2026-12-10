import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

interface ButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: any;
}

export const Button = ({
  onPress,
  title,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
}: ButtonProps) => {
  const getBackgroundColor = () => {
    if (disabled) return COLORS.disabled;
    switch (variant) {
      case 'primary':
        return COLORS.primary;
      case 'secondary':
        return COLORS.secondary;
      case 'outline':
        return COLORS.background;
      default:
        return COLORS.primary;
    }
  };

  const getTextColor = () => {
    return variant === 'outline' ? COLORS.primary : COLORS.background;
  };

  const getPadding = () => {
    switch (size) {
      case 'small':
        return { paddingVertical: SIZES.sm, paddingHorizontal: SIZES.base };
      case 'medium':
        return { paddingVertical: SIZES.base, paddingHorizontal: SIZES.lg };
      case 'large':
        return { paddingVertical: SIZES.lg, paddingHorizontal: SIZES.xl };
      default:
        return { paddingVertical: SIZES.base, paddingHorizontal: SIZES.lg };
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: variant === 'outline' ? COLORS.primary : 'transparent',
          borderWidth: variant === 'outline' ? 2 : 0,
          ...getPadding(),
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: getTextColor(),
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        {loading ? 'Loading...' : title}
      </Text>
    </TouchableOpacity>
  );
};

interface InputProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  style?: any;
  error?: string;
}

export const Input = ({
  placeholder,
  value,
  onChangeText,
  keyboardType = 'default',
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  style,
  error,
}: InputProps) => {
  return (
    <View style={[styles.inputContainer, style]}>
      <Text style={styles.inputLabel}>{placeholder}</Text>
      <View
        style={[
          styles.inputField,
          {
            borderColor: error ? COLORS.error : COLORS.border,
            borderWidth: error ? 2 : 1,
          },
        ]}
      >
        <input
          style={styles.textInput}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          numberOfLines={numberOfLines}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

interface CardProps {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
}

export const Card = ({ children, style, onPress }: CardProps) => {
  const content = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress}>{content}</TouchableOpacity>;
  }

  return content;
};

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium';
}

export const Badge = ({ label, variant = 'primary', size = 'small' }: BadgeProps) => {
  const getBackgroundColor = () => {
    switch (variant) {
      case 'success':
        return COLORS.success;
      case 'warning':
        return COLORS.warning;
      case 'error':
        return COLORS.error;
      default:
        return COLORS.primary;
    }
  };

  const getPadding = () => {
    return size === 'small'
      ? { paddingVertical: 4, paddingHorizontal: 8 }
      : { paddingVertical: 6, paddingHorizontal: 12 };
  };

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: getBackgroundColor(),
          ...getPadding(),
          borderRadius: size === 'small' ? 8 : 12,
        },
      ]}
    >
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};

interface AvatarProps {
  uri: string;
  size?: number;
  verified?: boolean;
}

export const Avatar = ({ uri, size = 48, verified = false }: AvatarProps) => {
  return (
    <View style={{ position: 'relative' }}>
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: COLORS.primary,
        }}
      />
      {verified && (
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            backgroundColor: COLORS.verified,
            borderRadius: 8,
            padding: 2,
          }}
        >
          <Text style={{ fontSize: 12, color: 'white' }}>✓</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: SIZES.base,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SIZES.xs,
  },
  inputField: {
    borderRadius: 8,
    paddingHorizontal: SIZES.base,
    paddingVertical: SIZES.sm,
    backgroundColor: COLORS.background,
  },
  textInput: {
    fontSize: 16,
    color: COLORS.text,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.error,
    marginTop: SIZES.xs,
  },
  card: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: SIZES.base,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  badge: {
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '600',
  },
});
