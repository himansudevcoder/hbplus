import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { GoogleLogo } from "@/components/ui/GoogleLogo";
import { useAuth } from "@/context/AuthContext";
import { ALLOWED_DOMAIN } from "@/lib/domain";
import { colors, spacing } from "@/theme";
import { Redirect } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const { session, initializing, signingIn, error, signIn, clearError } =
    useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 960;

  if (initializing) return <FullScreenLoader />;
  if (session) return <Redirect href="/dashboard" />;

  // console.log("Theme colors:", colors);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.layout}>
        {isWide && (
          <View style={styles.brandPanel}>
            <Text style={styles.brandMark}>HB+</Text>
            <Text style={styles.headline}>
              Everything your team needs, in one secure place.
            </Text>
            <Text style={styles.copy}>
              Sign in with your official company Google account to continue.
            </Text>
          </View>
        )}

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.formPanel}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.card}>
            {!isWide && <Text style={styles.logo}>HB+</Text>}
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Sign in with your official company account.
            </Text>

            {error ? (
              <ErrorBanner message={error} onDismiss={clearError} />
            ) : null}

            <Button
              variant="outline"
              title={signingIn ? "Signing in…" : "Login with Google"}
              icon={<GoogleLogo />}
              loading={signingIn}
              onPress={signIn}
            />
            <Text style={styles.hint}>
              Only @{ALLOWED_DOMAIN} accounts can access this app.
            </Text>
          </Card>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  layout: { flex: 1, flexDirection: "row" },
  brandPanel: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: "center",
    padding: spacing.xxl,
    gap: spacing.md,
  },
  brandMark: { fontSize: 40, fontWeight: "800", color: "#fff" },
  headline: {
    fontSize: 34,
    fontWeight: "700",
    color: "#fff",
    lineHeight: 42,
    maxWidth: 460,
  },
  copy: { fontSize: 16, color: "rgba(255,255,255,0.85)", maxWidth: 420 },
  formPanel: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: { width: "100%", maxWidth: 420 },
  logo: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.primary,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: spacing.lg,
  },
  hint: {
    textAlign: "center",
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.md,
  },
});
