const required = (value: string | undefined, name: string): string => {
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env, fill it in, then restart with "npx expo start -c".`,
    );
  }
  return value;
};

export const env = {
  supabaseUrl: required(
    process.env.EXPO_PUBLIC_SUPABASE_URL,
    "EXPO_PUBLIC_SUPABASE_URL",
  ),
  supabaseAnonKey: required(
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    "EXPO_PUBLIC_SUPABASE_ANON_KEY",
  ),
  allowedDomain: required(
    process.env.EXPO_PUBLIC_ALLOWED_DOMAIN,
    "EXPO_PUBLIC_ALLOWED_DOMAIN",
  )
    .trim()
    .toLowerCase()
    .replace(/^@/, ""),
};
