# HB+ Auth: React Native + Web (Google login, domain-restricted)

One codebase (Expo + React Native for Web) running on Android, iOS and the browser.
Login is Google OAuth 2.0 via Supabase; only `@hbplus.fit` emails can enter.

**Live demo:** https://YOUR-SITE.netlify.app

## Tech stack

Expo SDK 58, Expo Router, React Native Web, TypeScript, Supabase (Auth + Postgres + RLS), Google OAuth 2.0 (PKCE), Netlify.

## Setup

1. `git clone … && cd hbplus-auth && npm install`
2. Copy `.env.example` to `.env` and fill in the three values.
3. Run `supabase/schema.sql` in the Supabase SQL Editor.
4. Google Cloud: create a Web OAuth client. Redirect URI: `https://<ref>.supabase.co/auth/v1/callback`.
5. Supabase: enable Google provider; add redirect URLs (`http://localhost:8081/**`, `hbplusauth://**`, `exp://**`, your Netlify URL).
6. `npx expo start`, then press `w` (web) or `a` (Android) or `i` (iOS).
7. Make the first admin: `update public.profiles set role='admin' where email='you@hbplus.fit';`

## Authentication flow

User taps "Login with Google" → Google account picker → Supabase callback → database trigger validates the domain → profile row created → app receives a session (PKCE code exchange) → protected Dashboard.

## How domain restriction works (3 layers)

1. **Google hint:** the `hd` parameter pre-filters the account picker (convenience only).
2. **Database (authoritative):** a `BEFORE INSERT` trigger on `auth.users` rejects any email whose domain is not in `allowed_domains`. Non-company users are never created, so the client can't bypass it.
3. **Client check:** after login the app re-validates the email and signs out with the message
   "Access restricted. Please login using your official domain email."

## Security

- PKCE flow; short-lived access tokens with automatic refresh; no tokens in app code.
- Only the public key ships to the client; RLS is enabled on every table.
- Users cannot modify their own profile or role; roles change only through an admin-only SQL function.
- Protected routes are guarded in the router layout; unauthenticated deep links redirect to /login.
- Session storage: localStorage on web, AsyncStorage on native (supabase-js default pattern).

## Roles

`admin` can see all users and change roles. `user` sees only their own profile. Enforced by RLS, not just the UI.

## Project structure

`src/app` (routes) · `src/components` · `src/context` (auth state) · `src/services` · `src/lib` · `src/theme` · `supabase/schema.sql`

## Testing note

Success path was verified with a temporary test domain; rejection was verified with a non-allowed Google account (see screenshots).
