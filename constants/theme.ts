/**
 * Modern Design System for Student Companion App
 * Includes colors, typography, spacing, and component-specific styles
 */

import { Platform } from "react-native";

// ====== MODERN COLOR PALETTE ======
export const Colors = {
  light: {
    // Primary colors
    primary: "#4F46E5", // Indigo
    primaryLight: "#EEF2FF",
    primaryDark: "#4338CA",

    // Semantic colors
    success: "#10B981", // Emerald
    warning: "#F59E0B", // Amber
    danger: "#EF4444", // Red
    info: "#3B82F6", // Blue

    // Grayscale
    background: "#FAFAFA",
    surface: "#FFFFFF",
    surfaceVariant: "#F3F4F6",
    border: "#E5E7EB",
    disabled: "#D1D5DB",

    // Text colors
    text: "#111827",
    textSecondary: "#6B7280",
    textTertiary: "#9CA3AF",
    textInverse: "#FFFFFF",

    // Icon colors
    icon: "#6B7280",
    iconSecondary: "#9CA3AF",

    // Status specific
    completed: "#10B981",
    pending: "#F59E0B",
    overdue: "#EF4444",
    neutral: "#8B5CF6",

    // Tab navigation
    tabIconDefault: "#9CA3AF",
    tabIconSelected: "#4F46E5",
  },
  dark: {
    // Primary colors
    primary: "#818CF8", // Indigo light
    primaryLight: "#312E81",
    primaryDark: "#C7D2FE",

    // Semantic colors
    success: "#34D399", // Emerald light
    warning: "#FBBF24", // Amber light
    danger: "#F87171", // Red light
    info: "#60A5FA", // Blue light

    // Grayscale
    background: "#111827",
    surface: "#1F2937",
    surfaceVariant: "#374151",
    border: "#4B5563",
    disabled: "#6B7280",

    // Text colors
    text: "#F9FAFB",
    textSecondary: "#D1D5DB",
    textTertiary: "#9CA3AF",
    textInverse: "#111827",

    // Icon colors
    icon: "#D1D5DB",
    iconSecondary: "#9CA3AF",

    // Status specific
    completed: "#34D399",
    pending: "#FBBF24",
    overdue: "#F87171",
    neutral: "#C084FC",

    // Tab navigation
    tabIconDefault: "#6B7280",
    tabIconSelected: "#818CF8",
  },
};

// ====== TYPOGRAPHY SCALE ======
export const Typography = {
  // Headlines
  h1: {
    fontSize: 32,
    fontWeight: "700" as const,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 28,
    fontWeight: "700" as const,
    lineHeight: 36,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 24,
    fontWeight: "700" as const,
    lineHeight: 32,
  },
  // Subheadings
  subheading: {
    fontSize: 18,
    fontWeight: "600" as const,
    lineHeight: 28,
  },
  // Body text
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: "400" as const,
    lineHeight: 20,
  },
  // Labels
  label: {
    fontSize: 14,
    fontWeight: "600" as const,
    lineHeight: 20,
  },
  labelSmall: {
    fontSize: 12,
    fontWeight: "600" as const,
    lineHeight: 16,
  },
  // Caption
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
    lineHeight: 16,
  },
  captionSmall: {
    fontSize: 11,
    fontWeight: "400" as const,
    lineHeight: 14,
  },
};

// ====== SPACING SYSTEM ======
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// ====== BORDER RADIUS ======
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

// ====== SHADOWS / ELEVATION ======
export const Shadows = {
  xs: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
