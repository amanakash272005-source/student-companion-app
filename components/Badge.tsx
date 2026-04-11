import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { BorderRadius, Colors, Spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";
type BadgeSize = "sm" | "md" | "lg";

type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  style?: ViewStyle;
  icon?: string;
  onPress?: () => void;
};

export function Badge({
  label,
  variant = "default",
  size = "md",
  style,
  icon,
  onPress,
}: BadgeProps) {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];

  const variantStyles = {
    default: {
      backgroundColor: colors.surfaceVariant,
      color: colors.text,
    },
    success: {
      backgroundColor: colors.success + "20",
      color: colors.success,
    },
    warning: {
      backgroundColor: colors.warning + "20",
      color: colors.warning,
    },
    danger: {
      backgroundColor: colors.danger + "20",
      color: colors.danger,
    },
    info: {
      backgroundColor: colors.info + "20",
      color: colors.info,
    },
  };

  const sizeStyles = {
    sm: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      fontSize: 11,
    },
    md: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      fontSize: 12,
    },
    lg: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      fontSize: 14,
    },
  };

  const variantStyle = variantStyles[variant];
  const sizeStyle = sizeStyles[size];

  const content = (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: variantStyle.backgroundColor,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          paddingVertical: sizeStyle.paddingVertical,
        },
        style,
      ]}
    >
      {icon && (
        <Ionicons
          name={icon as any}
          size={sizeStyle.fontSize + 2}
          color={variantStyle.color}
          style={{ marginRight: Spacing.xs }}
        />
      )}
      <Text
        style={[
          {
            fontSize: sizeStyle.fontSize,
            color: variantStyle.color,
            fontWeight: "600",
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress}>{content}</TouchableOpacity>;
  }

  return content;
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: BorderRadius.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
});
