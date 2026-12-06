import { AdminUsers } from "@/components/AdminUsers";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { colors, spacing } from "@/theme";

import {
  ChevronDown,
  LogOut,
  UserRound,
  X,
  Flower2,
} from "lucide-react-native";

import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";

export default function Dashboard() {
  const { session, profile, isAdmin, signOut } = useAuth();
  const { width } = useWindowDimensions();

  const [menuVisible, setMenuVisible] = useState(false);

  const isMobile = width < 600;
  const isWeb = Platform.OS === "web";

  if (!session) return null;

  const email = session.user.email ?? "";
  const name = profile?.full_name ?? email;
  const role = profile?.role ?? "user";

  const handleLogout = async () => {
    setMenuVisible(false);
    await signOut();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[styles.container, { paddingHorizontal: isMobile ? 16 : 32 }]}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>HB+</Text>
              <Text style={styles.brandCaption}>
                Wellness That Understands Your Lifestyle.
              </Text>
              <Text style={[styles.heading, isMobile && styles.mobileHeading]}>
                Dashboard
              </Text>
            </View>

            {/* PROFILE AVATAR */}
            <Pressable
              onPress={() => setMenuVisible(true)}
              style={styles.avatarButton}
              accessibilityRole="button"
              accessibilityLabel="Open profile menu"
            >
              <Avatar uri={profile?.avatar_url} name={name} />
              <ChevronDown size={17} color={colors.primary} />
            </Pressable>
          </View>

          {/* WELCOME MESSAGE */}
          <View style={styles.intro}>
            <Text style={styles.introTitle}>Welcome back!</Text>
            <Text style={styles.introSubtitle}>
              You are successfully signed in.
            </Text>
          </View>

          {/* PROFILE CARD */}
          <Card style={styles.profileCard}>
            <View
              style={[
                styles.profileContent,
                isMobile && styles.mobileProfileContent,
              ]}
            >
              <View style={styles.iconBox}>
                <Flower2
                  size={isMobile ? 32 : 42}
                  color={colors.primary}
                  strokeWidth={1.8}
                />
              </View>

              <View style={styles.profileDetails}>
                <Text
                  style={[styles.name, isMobile && styles.mobileName]}
                  numberOfLines={1}
                >
                  Welcome, {name}
                </Text>

                <Text style={styles.email} numberOfLines={2}>
                  {email}
                </Text>

                <View style={styles.badge}>
                  <Badge role={role} />
                </View>
              </View>
            </View>
          </Card>

          {/* ADMIN SECTION */}
          {isAdmin && (
            <View style={styles.adminSection}>
              <Text style={styles.sectionTitle}>Administration</Text>

              <AdminUsers currentUserId={session.user.id} />
            </View>
          )}
        </View>
      </ScrollView>

      {/* PROFILE MENU */}
      <Modal
        visible={menuVisible}
        transparent
        animationType={isWeb ? "fade" : "slide"}
        onRequestClose={() => setMenuVisible(false)}
        statusBarTranslucent
      >
        <View
          style={[
            styles.modalRoot,
            isWeb ? styles.webModalRoot : styles.mobileModalRoot,
          ]}
        >
          {/* BACKDROP */}
          <Pressable
            style={styles.backdrop}
            onPress={() => setMenuVisible(false)}
          />

          {/* MENU */}
          <View
            style={[styles.menu, isWeb ? styles.webMenu : styles.mobileMenu]}
          >
            {!isWeb && <View style={styles.handle} />}

            {/* USER INFORMATION */}
            <View style={styles.menuUser}>
              <Avatar uri={profile?.avatar_url} name={name} />

              <View style={styles.menuUserDetails}>
                <Text style={styles.menuName} numberOfLines={1}>
                  {name}
                </Text>
                <Text style={styles.menuEmail} numberOfLines={1}>
                  {email}
                </Text>
              </View>

              {!isWeb && (
                <Pressable onPress={() => setMenuVisible(false)} hitSlop={12}>
                  <X size={21} color={colors.muted} />
                </Pressable>
              )}
            </View>

            <View style={styles.divider} />

            {/* PROFILE */}
            <Pressable
              style={styles.menuItem}
              onPress={() => setMenuVisible(false)}
            >
              <UserRound size={19} color={colors.text} />
              <Text style={styles.menuItemText}>Profile</Text>
            </Pressable>

            <View style={styles.divider} />

            {/* LOGOUT */}
            <Pressable style={styles.logoutItem} onPress={handleLogout}>
              <LogOut size={19} color="#DC2626" />
              <Text style={styles.logoutText}>Logout</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  scroll: {
    alignItems: "center",
    flexGrow: 1,
    paddingVertical: 24,
  },

  container: {
    width: "100%",
    maxWidth: 1100,
    gap: spacing.lg,
  },

  // HEADER
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },

  brand: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 1,
  },
  brandCaption: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 0.3,
    marginTop: 2,
    marginBottom: 5,
  },
  heading: {
    fontSize: 34,
    fontWeight: "800",
    color: colors.text,
    marginTop: 3,
  },

  mobileHeading: {
    fontSize: 29,
  },

  avatarButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 4,
  },

  // INTRO
  intro: {
    gap: 5,
    marginBottom: 8,
  },

  introTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },

  introSubtitle: {
    fontSize: 15,
    color: colors.muted,
  },

  // PROFILE CARD
  profileCard: {
    padding: 28,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },

  profileContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    minHeight: 110,
  },

  mobileProfileContent: {
    gap: 14,
  },

  iconBox: {
    width: 76,
    height: 76,
    borderRadius: 20,
    backgroundColor: "#E8F7EE",
    alignItems: "center",
    justifyContent: "center",
  },

  profileDetails: {
    flex: 1,
    gap: 7,
    minWidth: 0,
  },

  name: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },

  mobileName: {
    fontSize: 19,
  },

  email: {
    fontSize: 15,
    color: colors.muted,
  },

  badge: {
    alignSelf: "flex-start",
    marginTop: 3,
  },

  // ADMIN
  adminSection: {
    gap: 14,
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },

  // MODAL
  modalRoot: {
    flex: 1,
  },

  webModalRoot: {
    justifyContent: "flex-start",
    alignItems: "flex-end",
  },

  mobileModalRoot: {
    justifyContent: "flex-end",
  },

  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(15, 23, 42, 0.35)",
  },

  menu: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },

  webMenu: {
    position: "absolute",
    top: 85,
    right: 32,
    width: 240,
    borderRadius: 16,
    padding: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 6 },
  },

  mobileMenu: {
    width: "100%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
  },

  handle: {
    width: 42,
    height: 5,
    backgroundColor: "#CBD5E1",
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 24,
  },

  menuUser: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },

  menuUserDetails: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },

  menuName: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },

  menuEmail: {
    fontSize: 13,
    color: colors.muted,
  },

  divider: {
    height: 1,
    backgroundColor: "#E9EEF2",
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 15,
    paddingHorizontal: 10,
  },

  menuItemText: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.text,
  },

  logoutItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 15,
    paddingHorizontal: 10,
    backgroundColor: "#FFF7F7",
    borderRadius: 10,
    marginTop: 5,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#DC2626",
  },
});
