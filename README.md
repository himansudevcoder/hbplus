# HBPlus Auth

### Cross-Platform Google Authentication with Domain-Based Access Control

A secure, cross-platform authentication application built with **React Native (Expo)** and **Supabase**, supporting Android, iOS, and Web from a single codebase.

### Key Features

- **Google Authentication:** Secure login using Google OAuth 2.0.
- **Domain-Based Access:** Restricts login exclusively to `@hbplus.fit` email addresses.
- **Access Control:** Blocks unauthorized Google accounts from accessing the application.
- **Cross-Platform Support:** Runs on Android, iOS, and Web.
- **Supabase Integration:** Handles authentication, user sessions, and profile management.
- **Protected Dashboard:** Allows access only to authorized, authenticated users.

**Live demo:** https://hbplusfit-auth.netlify.app

## Application Preview & Demo

### Web Application

![Web Application](docs/screenshots/web-preview.png)

[Watch Web Demo](https://youtu.be/Mowd8JSd-mI)

### Android Application

![Android Application](docs/screenshots/android-preview.png)

[Watch Android Demo](https://youtube.com/shorts/PsKmXYF8UDY)

### iOS Application

![iOS Application](docs/screenshots/ios-preview.png)

[Watch iOS Demo](https://youtube.com/shorts/14cUbpOebeg)

---

## Tech Stack, Tools & Documentation

- React Native (Expo Framework) (Web, Android & iOS)
- Google OAuth 2.0 (Authentication)
- Supabase (Backend-as-a-Service)
- Netlify (Deployment)
- Claude (AI-Assisted Development)
- Figma (Project Documentation & Visual Walkthrough)
- Git (Version Control)
- VN Video Editor (Demo Video Editing)
- README.md (Project Documentation & Development Process)
- tldraw (Visual Folder Structure Diagram)

## Setup & Installation

1. **Clone the repository:** Download the project and install dependencies using `npm install`.

   ```bash
   git clone git@github.com:himansudevcoder/hbplus.git
   cd hbplus/hbplus-auth
   npm install
   ```

2. **Environment variables:** Copy `.env.example` to `.env` and add the three required values.
3. **Database setup:** Run `supabase/schema.sql` in the Supabase SQL Editor.
4. **Google OAuth:** Create a Web OAuth client in Google Cloud and add the Supabase callback URL as the redirect URI.
5. **Supabase authentication:** Enable Google sign-in and configure the allowed redirect URLs for local development, Expo and Netlify.
### Supabase Configuration

![Supabase Setup](docs/screenshots/supabase-setup.png)

### Google OAuth Configuration

![Google OAuth Setup](docs/screenshots/google-oauth-setup.png)

6. **Start the application:** Run `npx expo start`. Press `w` for Web, `a` for Android or `i` for iOS.
7. **Admin setup:** Run the SQL query below to assign the admin role to your account:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'you@hbplus.fit';
   ```

## Authentication Flow

1. User clicks **Login with Google**.
2. Google shows the account selection screen.
3. Supabase checks whether the Google account's email domain is allowed.
4. If allowed, a user profile is created in the database.
5. The app completes sign-in and receives a session.
6. User is redirected to the protected Dashboard.

## How Domain Restriction Works

1. **Google Sign-In:** Guides users toward selecting their official company Google account.
2. **Database Validation:** Checks the email domain before creating a user account. Only `@hbplus.fit` accounts are allowed.
3. **Client-Side Validation:** Checks the email again after sign-in. Unauthorized users are signed out and shown an access-restricted message.

`Access restricted. Please login using your official domain email.`

## Security

- **Secure Login:** Protects the Google sign-in process.
- **Role Protection:** Prevents normal users from changing their roles or permissions.
- **Protected Pages:** Only logged-in users can access the Dashboard.
- **Session Management:** Keeps users logged in across Web and mobile platforms.

## Roles

`admin` can see all users and change roles. `user` sees only their own profile. Enforced by RLS, not just the UI.

## Project Structure

The following diagram illustrates the folder organization of the application.

![HBPlus Auth Folder Structure](docs/diagrams/folder-structure.png)

### Folder Overview

- `src/app` → Application routes & navigation
- `src/components` → Reusable UI components
- `src/config` → Environment configuration
- `src/context` → Global authentication state
- `src/lib` → Supabase client, OAuth & domain utilities
- `src/services` → Authentication & profile operations
- `src/theme` → Theme configuration
- `src/types` → TypeScript type definitions
- `assets` → App icons & image assets
- `supabase/schema.sql` → Database schema definition
- `app.json` → Expo configuration
- `netlify.toml` → Netlify deployment configuration
- `package.json` → Dependencies & scripts
- `README.md` → Project documentation
- `tsconfig.json` → TypeScript configuration

## Testing Note

- **Expected Success Path:** `example@hbplus.fit` → Login should be allowed and Dashboard access granted.
- **Expected Rejection Path:** `example@gmail.com` → Login should be rejected with the error message:

  "Access restricted. Please login using your official domain email."

_Note: These are the expected authentication outcomes based on the assessment requirements. Live verification using an official `@hbplus.fit` account was not performed due to lack of account access._
