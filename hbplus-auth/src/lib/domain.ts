import { env } from "@/config/env";

export const ALLOWED_DOMAIN = env.allowedDomain;

export const DOMAIN_ERROR_MESSAGE =
  "Access restricted. Please login using your official domain email.";

/** Exact domain match: blocks lookalikes such as user@evil.hbplus.fit. */
export function isAllowedEmail(email?: string | null): boolean {
  if (!email) return false;
  const parts = email.trim().toLowerCase().split("@");
  return (
    parts.length === 2 && parts[0].length > 0 && parts[1] === ALLOWED_DOMAIN
  );
}
