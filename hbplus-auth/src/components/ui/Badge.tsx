import { colors, radius, spacing } from "@/theme";
import type { Role } from "@/types";
import { StyleSheet, Text, View } from "react-native";

export function Badge({ role }: { role: Role }) {
  const admin = role === "admin";
  return (
    <View
      style={[styles.badge, admin && { backgroundColor: colors.primarySoft }]}
    >
      <Text style={[styles.text, admin && { color: colors.primary }]}>
        {role.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#EEF2F7",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: colors.muted,
  },
});
