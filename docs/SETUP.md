# Developer setup

## Accounts needed (created by a person)
- A Supabase project with Google sign-in enabled.
- A Google Cloud OAuth client whose redirect is the Supabase callback URL.
- A Vercel project linked to this GitHub repository.

## Environment
Copy `.env.example` to `.env.local` and fill in:

- `NEXT_PUBLIC_SUPABASE_URL`: the Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: the public anon/publishable key.
- `SUPABASE_URL`: optional server-only URL override.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only service-role key used only by `src/lib/supabase/admin.ts`.

Never commit `.env.local` or the service-role key. The admin client imports `server-only` and must never be imported from a Client Component.

## Supabase Google provider
1. Create an OAuth client in Google Cloud.
2. In Supabase Auth provider settings, enable Google and add the Google client ID and secret.
3. Add `http://localhost:3000/auth/callback` and the deployed `/auth/callback` URL to the allowed redirect URLs as appropriate.

Password sign-in remains disabled.

## Node
Use the Node.js version in `.nvmrc`:

```bash
nvm use
npm ci
npm run dev
```

## Quality commands
```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run e2e
```
