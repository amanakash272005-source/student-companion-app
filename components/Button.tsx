import React from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle,
} from "react-native";
import {
    BorderRadius,
    Colors,
    Shadows,
    Spacing,
    Typography,
} from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "danger"
  | "success";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  onPress: () => void;
  children: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
};

export function Button({
  onPress,
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];

  const variantStyles: Record<
    ButtonVariant,
    { container: ViewStyle; text: TextStyle }
  > = {
    primary: {
      container: {
        backgroundColor: colors.primary,
      },
      text: {
        color: colors.textInverse,
      },
    },
    secondary: {
      container: {
        backgroundColor: colors.primaryLight,
        borderWidth: 1,
        borderColor: colors.primary,
      },
      text: {
        color: colors.primary,
      },
    },
    tertiary: {
      container: {
        backgroundColor: "transparent",
      },
      text: {
        color: colors.primary,
      },
    },
    danger: {
      container: {
        backgroundColor: colors.danger,
      },
      text: {
        color: colors.textInverse,
      },
    },
    success: {
      container: {
        backgroundColor: colors.success,
      },
      text: {
        color: colors.textInverse,
      },
    },
  };

  const sizeStyles: Record<
    ButtonSize,
    { height: number; paddingHorizontal: number }
  > = {
    sm: {
      height: 32,
      paddingHorizontal: Spacing.md,
    },
    md: {
      height: 40,
      paddingHorizontal: Spacing.lg,
    },
    lg: {
      height: 48,
      paddingHorizontal: Spacing.xl,
    },
  };

  const buttonVariantStyle = variantStyles[variant];
  const buttonSizeStyle = sizeStyles[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        buttonSizeStyle,
        buttonVariantStyle.container,
        disabled && { opacity: 0.5 },
        Shadows.sm,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={buttonVariantStyle.text.color} />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.text,
              size === "sm" ? Typography.labelSmall : Typography.label,
              buttonVariantStyle.text,
              textStyle,
            ]}
          >
            {children}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: Spacing.sm,
  },
  text: {
    fontWeight: "600",
  },
});
