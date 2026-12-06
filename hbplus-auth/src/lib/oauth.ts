import { DOMAIN_ERROR_MESSAGE } from "./domain";

/** Reads params from both ?query and #hash (Supabase may use either). */
export function readUrlParams(url: string): Record<string, string> {
  const out: Record<string, string> = {};
  const [beforeHash, hash = ""] = url.split("#");
  const query = beforeHash.split("?")[1] ?? "";
  [query, hash].forEach((chunk) => {
    new URLSearchParams(chunk).forEach((value, key) => {
      out[key] = value;
    });
  });
  return out;
}

/** Turns OAuth error params into a user-friendly message (or null if no error). */
export function messageFromOAuthParams(
  params: Record<string, string>,
): string | null {
  if (!params.error && !params.error_description) return null;

  const text =
    `${params.error_description ?? ""} ${params.error_code ?? ""}`.toLowerCase();

  // Our DB trigger rejected the signup → Supabase reports "Database error saving new user".
  if (
    text.includes("database error") ||
    text.includes("access restricted") ||
    text.includes("unexpected_failure")
  ) {
    return DOMAIN_ERROR_MESSAGE;
  }
  if (params.error === "access_denied") return "Sign-in was cancelled.";
  return "Login failed. Please try again.";
}
