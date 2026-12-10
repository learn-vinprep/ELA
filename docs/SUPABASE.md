# Supabase integration — connection foundation

Use the existing US project selected by the owner. Copy the exact project URL and publishable key directly from the Supabase dashboard into Hostinger Web App > Environment variables:

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

Do not commit .env.local or real key values. The publishable key is designed for client use but cannot replace RLS. Do not add a database password, secret/service-role key, OpenAI or PayPal credentials. Redeploy after changing NEXT_PUBLIC_ values because Next.js embeds them at build time. Preserve the existing npm run build command (Webpack).

## Implementation

The SDK and SSR package are pinned in package.json. utils/supabase/client.ts is the browser helper; server.ts is the Server Component helper. proxy.ts at repository root invokes utils/supabase/proxy.ts for account-related paths, validates JWT claims and refreshes cookies on both sides. Auth-related responses must not be shared-cached; future session-changing handlers must propagate cache headers and cookies. Proxy is not an authorization boundary: verify identity and permissions again in protected server code and RLS.

The original branded homepage is unchanged. The sample todos query is intentionally omitted because no such table exists in this project. Optional agent skills are not required to build the web app.

## Smoke test

After a successful build, visit /api/health and /api/supabase-health on the deployed temporary domain. The latter returns HTTP 200 and {"supabase":"connected"} if the configured project's Auth settings endpoint accepts the request; HTTP 503 and {"supabase":"not_configured"} if required values are missing/invalid; or HTTP 503 and {"supabase":"connection_failed"} if the upstream service rejects or times out. The response exposes no keys, tokens, records or provider error details. This is a connection probe, not a test of database access policies or user login. Remove or rate-limit the diagnostic endpoint before commercial launch.

## Enrollment remains closed

No registration/login forms, user tables, RLS migrations, payment flows or student records are introduced by this commit. In Supabase Authentication settings, disable public signups until consent and access policies are implemented. Next implement versioned schema and RLS, then protected account flows and test using synthetic adult accounts only. No student data until privacy, parental consent and security requirements are met.

References:
- https://supabase.com/docs/guides/auth/server-side/creating-a-client
- https://nextjs.org/docs/app/api-reference/file-conventions/proxy
