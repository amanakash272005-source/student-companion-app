import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { BorderRadius, Colors, Shadows, Spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

type CardProps = {
  style?: ViewStyle | ViewStyle[];
  children: React.ReactNode;
  elevation?: "xs" | "sm" | "md" | "lg";
  variant?: "elevated" | "filled" | "outlined";
};

export function Card({
  children,
  style,
  elevation = "md",
  variant = "elevated",
}: CardProps) {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];
  const shadowStyle = Shadows[elevation as keyof typeof Shadows];

  const variantStyles = {
    elevated: {
      backgroundColor: colors.surface,
      ...shadowStyle,
    },
    filled: {
      backgroundColor: colors.surfaceVariant,
    },
    outlined: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
  };

  return (
    <View style={[styles.card, variantStyles[variant], style]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
});
