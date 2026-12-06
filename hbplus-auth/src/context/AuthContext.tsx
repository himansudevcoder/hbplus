import { DOMAIN_ERROR_MESSAGE, isAllowedEmail } from "@/lib/domain";
import { messageFromOAuthParams, readUrlParams } from "@/lib/oauth";
import { supabase } from "@/lib/supabase";
import { AuthFlowError, signInWithGoogle, signOutUser } from "@/services/auth";
import { fetchMyProfile } from "@/services/profiles";
import type { Profile } from "@/types";
import type { Session } from "@supabase/supabase-js";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  isAdmin: boolean;
  initializing: boolean;
  signingIn: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Web: an OAuth error may be waiting in the URL after the Google redirect. */
function readInitialUrlError(): string | null {
  if (Platform.OS !== "web" || typeof window === "undefined") return null;
  return messageFromOAuthParams(readUrlParams(window.location.href));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(readInitialUrlError);
  const loadedUserId = useRef<string | null>(null);

  const applySession = useCallback(async (next: Session | null) => {
    if (!next) {
      loadedUserId.current = null;
      setSession(null);
      setProfile(null);
      return;
    }

    // Defense in depth: even if the DB gate was bypassed, never let a wrong domain in.
    if (!isAllowedEmail(next.user.email)) {
      loadedUserId.current = null;
      setError(DOMAIN_ERROR_MESSAGE);
      setSession(null);
      setProfile(null);
      await supabase.auth.signOut();
      return;
    }

    if (loadedUserId.current !== next.user.id) {
      const loaded = await fetchMyProfile(next.user.id);
      loadedUserId.current = next.user.id;
      setProfile(loaded);
    }
    setSession(next);
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => applySession(data.session))
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setInitializing(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, next) => {
        if (event === "INITIAL_SESSION") return; // handled by getSession above
        // Never call Supabase directly inside this callback (can deadlock), so defer.
        setTimeout(() => {
          if (mounted) void applySession(next);
        }, 0);
      },
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [applySession]);

  // Web: remove OAuth error params from the address bar after we've captured them.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    if (/[?#&](error|error_description)=/.test(window.location.href)) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  // Web: if the user presses Back from Google's page, don't leave the button stuck loading.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setSigningIn(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const signIn = useCallback(async () => {
    setError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
      if (Platform.OS !== "web") {
        const { data } = await supabase.auth.getSession();
        await applySession(data.session);
        setSigningIn(false);
      }
      // Web: the page is navigating to Google, keep the loading state.
    } catch (e) {
      setError(
        e instanceof AuthFlowError
          ? e.message
          : "Login failed. Please try again.",
      );
      setSigningIn(false);
    }
  }, [applySession]);

  const signOut = useCallback(async () => {
    await signOutUser();
    await applySession(null);
  }, [applySession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      isAdmin: profile?.role === "admin",
      initializing,
      signingIn,
      error,
      signIn,
      signOut,
      clearError: () => setError(null),
    }),
    [session, profile, initializing, signingIn, error, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
