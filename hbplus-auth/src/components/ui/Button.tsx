import { colors, radius, spacing } from "@/theme";
import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

type Variant = "primary" | "outline" | "dark";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  icon?: React.ReactNode;
  small?: boolean;
};

const palette: Record<Variant, { bg: string; fg: string; border: string }> = {
  primary: { bg: colors.primary, fg: "#fff", border: colors.primary },
  outline: { bg: colors.surface, fg: colors.text, border: colors.border },
  dark: { bg: colors.dark, fg: "#fff", border: colors.dark },
};

export function Button({
  title,
  onPress,
  loading,
  disabled,
  variant = "primary",
  icon,
  small,
}: Props) {
  const off = disabled || loading;
  const p = palette[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        { backgroundColor: p.bg, borderColor: p.border },
        pressed && { opacity: 0.85 },
        off && { opacity: 0.6 },
      ]}
    >
      {loading ? <ActivityIndicator color={p.fg} /> : icon}
      <Text style={[styles.label, small && { fontSize: 14 }, { color: p.fg }]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    cursor: "pointer",
  } as any,
  small: { minHeight: 38, paddingHorizontal: spacing.md },
  label: { fontSize: 16, fontWeight: "600" },
});
