# Deployment

## Vercel
Import this repository into Vercel and use the Next.js preset.

Configure these environment variables in Vercel:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` for server-only administration
- `SUPABASE_URL` only if the deployment needs a separate server-only URL

Configure the Supabase Google provider callback URL after the Vercel project domain is known.
Set `NEXT_PUBLIC_SITE_URL=https://your-project.vercel.app` and add both:

- `https://your-project.vercel.app/auth/callback`
- the Supabase OAuth callback URL shown by the Google provider settings

## Preview checks
For every pull request, confirm:

1. The preview deployment starts successfully.
2. `/sign-in` renders.
3. `/dashboard` redirects unauthenticated users to `/sign-in`.
4. Google OAuth completes with the configured preview callback URL.
5. Sign-out returns the user to `/sign-in`.
