import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { BorderRadius, Colors, Spacing, Typography } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

type TextInputFieldProps = TextInputProps & {
  label?: string;
  error?: string;
  icon?: string;
  onIconPress?: () => void;
  containerStyle?: ViewStyle;
  multiline?: boolean;
};

export function TextInputField({
  label,
  error,
  icon,
  onIconPress,
  containerStyle,
  multiline = false,
  editable = true,
  ...props
}: TextInputFieldProps) {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <View style={containerStyle}>
      {label && (
        <Text
          style={[
            Typography.label,
            {
              color: colors.text,
              marginBottom: Spacing.sm,
            },
          ]}
        >
          {label}
        </Text>
      )}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.surface,
            borderColor: error
              ? colors.danger
              : isFocused
                ? colors.primary
                : colors.border,
            borderWidth: 1.5,
          },
        ]}
      >
        {icon && (
          <Ionicons
            name={icon as any}
            size={20}
            color={isFocused ? colors.primary : colors.textSecondary}
            style={{ marginRight: Spacing.md }}
          />
        )}
        <TextInput
          {...props}
          multiline={multiline}
          editable={editable}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.input,
            {
              color: editable ? colors.text : colors.disabled,
              fontSize: Typography.body.fontSize,
            },
            multiline && { minHeight: 100 },
          ]}
          placeholderTextColor={colors.textSecondary}
        />
        {onIconPress && (
          <TouchableOpacity
            onPress={onIconPress}
            style={{ padding: Spacing.sm }}
          >
            <Ionicons
              name="close-circle"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text
          style={[
            Typography.caption,
            {
              color: colors.danger,
              marginTop: Spacing.xs,
            },
          ]}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    height: 48,
  },
  input: {
    flex: 1,
    fontWeight: "500",
  },
});
