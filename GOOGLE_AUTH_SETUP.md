# Google OAuth Setup Guide

Follow these steps to enable Google authentication in your whiteboard app.

## Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. If prompted, configure the OAuth consent screen:
   - Choose **External** user type
   - Fill in app name, user support email, and developer contact
   - Add scopes: `email`, `profile`, `openid`
   - Add test users if needed
6. For Application type, select **Web application**
7. Add authorized redirect URIs:
   ```
   https://tuhmibstzhpuydpxbmqd.supabase.co/auth/v1/callback
   ```
8. Click **Create**
9. Copy the **Client ID** and **Client Secret**

## Step 2: Configure Supabase

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Authentication** → **Providers**
4. Find **Google** in the list and click to expand
5. Enable the Google provider
6. Paste your Google **Client ID** and **Client Secret**
7. Click **Save**

## Step 3: Test the Integration

1. Restart your Next.js dev server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:3000`
3. Click **Sign In**
4. Click **Sign in with Google**
5. You should be redirected to Google's sign-in page
6. After signing in, you'll be redirected back to your app

## Step 4: Production Setup

When deploying to production:

1. Update the authorized redirect URIs in Google Cloud Console:
   ```
   https://your-production-domain.com/auth/callback
   ```

2. Update the Site URL in Supabase:
   - Go to **Authentication** → **URL Configuration**
   - Set **Site URL** to your production domain

## Troubleshooting

### "Redirect URI mismatch" error
- Make sure the redirect URI in Google Cloud Console exactly matches:
  `https://tuhmibstzhpuydpxbmqd.supabase.co/auth/v1/callback`

### "Access blocked: This app's request is invalid"
- Complete the OAuth consent screen configuration
- Add your email as a test user if the app is not verified

### Users not syncing to database
- Check the browser console for errors
- Verify the Supabase anon key is correct in `.env`
- Check server logs for database connection issues

## Features

✅ One-click Google sign-in
✅ Automatic user profile sync
✅ Email and name imported from Google account
✅ Secure OAuth 2.0 flow
✅ Works alongside email/password auth
✅ Guest mode still available
