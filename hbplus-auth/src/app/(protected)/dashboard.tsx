import { AdminUsers } from "@/components/AdminUsers";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { ALLOWED_DOMAIN } from "@/lib/domain";
import { colors, spacing } from "@/theme";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const fmt = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString() : "—";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export default function Dashboard() {
  const { session, profile, isAdmin, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const wide = width >= 720;

  if (!session) return null; // guard handles the redirect
  const email = session.user.email ?? "";
  const name = profile?.full_name ?? email;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>HB+</Text>
              <Text style={styles.h1}>Dashboard</Text>
            </View>
            <Button title="Logout" variant="dark" small onPress={signOut} />
          </View>

          <View style={[styles.grid, wide && { flexDirection: "row" }]}>
            <Card style={{ flex: 1 }}>
              <View style={styles.profileRow}>
                <Avatar uri={profile?.avatar_url} name={name} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.name} numberOfLines={1}>
                    Welcome, {name}
                  </Text>
                  <Text style={styles.email} numberOfLines={1}>
                    {email}
                  </Text>
                  <Badge role={profile?.role ?? "user"} />
                </View>
              </View>
            </Card>

            <Card style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Account & security</Text>
              <InfoRow label="Domain" value={`@${ALLOWED_DOMAIN} (verified)`} />
              <InfoRow
                label="Sign-in method"
                value={String(session.user.app_metadata.provider ?? "google")}
              />
              <InfoRow label="Last login" value={fmt(profile?.last_login)} />
              <InfoRow label="Session" value="Auto-refreshing" />
            </Card>
          </View>

          {isAdmin && <AdminUsers currentUserId={session.user.id} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { alignItems: "center", padding: spacing.md },
  container: { width: "100%", maxWidth: 960, gap: spacing.md },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  brand: {
    color: colors.primary,
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 1,
  },
  h1: { fontSize: 28, fontWeight: "800", color: colors.text },
  grid: { gap: spacing.md },
  profileRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  name: { fontSize: 20, fontWeight: "700", color: colors.text },
  email: { color: colors.muted },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingVertical: 8,
  },
  infoLabel: { color: colors.muted },
  infoValue: { color: colors.text, fontWeight: "600", flexShrink: 1 },
});
