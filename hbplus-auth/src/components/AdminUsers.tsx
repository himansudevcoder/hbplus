import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { fetchAllProfiles, setUserRole } from "@/services/profiles";
import { colors, spacing } from "@/theme";
import type { Profile, Role } from "@/types";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export function AdminUsers({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const data = await fetchAllProfiles();
        if (!cancelled) setUsers(data);
      } catch {
        if (!cancelled) setError("Could not load users.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const toggleRole = async (user: Profile) => {
    const next: Role = user.role === "admin" ? "user" : "admin";
    setBusyId(user.id);
    setError(null);
    try {
      await setUserRole(user.id, next);
      setReloadKey((k) => k + 1); // triggers a refetch
    } catch {
      setError("Could not update role.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card>
      <Text style={styles.title}>Team members</Text>
      <Text style={styles.sub}>
        Visible to admins only (enforced by database policies).
      </Text>
      {error ? (
        <ErrorBanner message={error} onDismiss={() => setError(null)} />
      ) : null}
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        users.map((u) => (
          <View key={u.id} style={styles.row}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.email} numberOfLines={1}>
                {u.email}
              </Text>
              <Badge role={u.role} />
            </View>
            {u.id !== currentUserId && (
              <Button
                small
                variant="outline"
                title={u.role === "admin" ? "Make user" : "Make admin"}
                loading={busyId === u.id}
                onPress={() => toggleRole(u)}
              />
            )}
          </View>
        ))
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: "700", color: colors.text },
  sub: { color: colors.muted, marginTop: 2, marginBottom: spacing.md },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  email: { fontSize: 15, fontWeight: "600", color: colors.text },
});
