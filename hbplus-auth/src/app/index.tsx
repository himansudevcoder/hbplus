import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { useAuth } from "@/context/AuthContext";
import { Redirect } from "expo-router";

export default function Index() {
  const { session, initializing } = useAuth();
  if (initializing) return <FullScreenLoader />;
  return <Redirect href={session ? "/dashboard" : "/login"} />;
}
