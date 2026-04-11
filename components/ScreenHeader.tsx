import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { BorderRadius, Colors, Spacing, Typography } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onRightPress?: () => void;
  rightIcon?: string;
  onLeftPress?: () => void;
  leftIcon?: string;
  style?: ViewStyle;
  showBackButton?: boolean;
};

export function ScreenHeader({
  title,
  subtitle,
  onRightPress,
  rightIcon = "add",
  onLeftPress,
  leftIcon,
  style,
  showBackButton = false,
}: ScreenHeaderProps) {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        },
        style,
      ]}
    >
      <View style={styles.titleContainer}>
        {(showBackButton || leftIcon) && (
          <TouchableOpacity onPress={onLeftPress} style={styles.iconButton}>
            <Ionicons
              name={leftIcon || "chevron-back"}
              size={24}
              color={colors.primary}
            />
          </TouchableOpacity>
        )}
        <View style={styles.textContainer}>
          <Text style={[Typography.h2, { color: colors.text }]}>{title}</Text>
          {subtitle && (
            <Text
              style={[
                Typography.bodySmall,
                { color: colors.textSecondary, marginTop: Spacing.xs },
              ]}
            >
              {subtitle}
            </Text>
          )}
        </View>
      </View>

      {onRightPress && (
        <TouchableOpacity
          onPress={onRightPress}
          style={[
            styles.actionButton,
            { backgroundColor: colors.primaryLight },
          ]}
        >
          <Ionicons name={rightIcon as any} size={20} color={colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
  },
  titleContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  iconButton: {
    padding: Spacing.md,
    marginLeft: -Spacing.md,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
});
