import { messageFromOAuthParams, readUrlParams } from "@/lib/oauth";
import { supabase } from "@/lib/supabase";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Alert, Platform } from "react-native";

WebBrowser.maybeCompleteAuthSession();

/** Errors with a message that is safe to show to the user. */
export class AuthFlowError extends Error {}

export async function signInWithGoogle(): Promise<void> {
  const isWeb = Platform.OS === "web";
  const redirectTo = isWeb
    ? window.location.origin
    : Linking.createURL("auth/callback");

  // if (!isWeb) {
  //   await new Promise<void>((resolve) =>
  //     Alert.alert("Redirect URL", redirectTo, [
  //       { text: "OK", onPress: () => resolve() },
  //     ]),
  //   );
  // }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: !isWeb,
      queryParams: { prompt: "select_account" }, // no `hd`, so every Google account can be chosen
    },
  });

  if (error) throw error;
  if (isWeb) return; // browser navigates to Google automatically
  if (!data.url) throw new AuthFlowError("Could not start Google sign-in.");

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== "success") return; // user closed the browser

  // console.log("REDIRECT URL:", redirectTo);

  const params = readUrlParams(result.url);
  const oauthError = messageFromOAuthParams(params);
  if (oauthError) throw new AuthFlowError(oauthError);
  if (!params.code)
    throw new AuthFlowError("Sign-in did not complete. Please try again.");

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(
    params.code,
  );
  if (exchangeError) throw exchangeError;
}

export async function signOutUser(): Promise<void> {
  await supabase.auth.signOut();
}
