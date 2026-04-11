import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Colors, Spacing, Typography } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

type LoadingSpinnerProps = {
  size?: "small" | "large";
  color?: string;
  message?: string;
};

export function LoadingSpinner({
  size = "large",
  color,
  message,
}: LoadingSpinnerProps) {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];
  const spinnerColor = color || colors.primary;

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={spinnerColor} />
      {message && (
        <Text
          style={[
            Typography.body,
            {
              color: colors.textSecondary,
              marginTop: Spacing.md,
            },
          ]}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

type EmptyStateProps = {
  icon?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon = "inbox",
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];

  return (
    <View style={styles.emptyContainer}>
      <Ionicons
        name={icon as any}
        size={64}
        color={colors.textTertiary}
        style={{ marginBottom: Spacing.lg }}
      />
      <Text
        style={[
          Typography.subheading,
          {
            color: colors.text,
            textAlign: "center",
          },
        ]}
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          style={[
            Typography.bodySmall,
            {
              color: colors.textSecondary,
              textAlign: "center",
              marginTop: Spacing.sm,
            },
          ]}
        >
          {subtitle}
        </Text>
      )}
      {actionLabel && onAction && (
        <TouchableOpacity
          onPress={onAction}
          style={{
            marginTop: Spacing.lg,
            paddingHorizontal: Spacing.lg,
            paddingVertical: Spacing.md,
            backgroundColor: colors.primaryLight,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: colors.primary, fontWeight: "600" }}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

import { TouchableOpacity } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
});
