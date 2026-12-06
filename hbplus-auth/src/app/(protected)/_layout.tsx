import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { useAuth } from "@/context/AuthContext";
import { Redirect, Stack } from "expo-router";

export default function ProtectedLayout() {
  const { session, initializing } = useAuth();
  if (initializing) return <FullScreenLoader />;
  if (!session) return <Redirect href="/login" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
