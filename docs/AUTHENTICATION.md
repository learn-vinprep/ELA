# Phase 5: invitation-only authentication

## Before deployment
Use the existing vinprep-learn-usa project and verified identity RLS migration. Confirm public signup and anonymous sign-ins are OFF in Supabase Authentication settings, email provider and email confirmation ON, TOTP MFA enabled. Use test adult accounts only. No privileged keys are required. Browser signup is not implemented. This commit does not change provider settings.

In Hostinger keep the existing two Supabase public environment values and add NEXT_PUBLIC_SITE_URL set to the exact HTTPS temporary app origin (no path). Redeploy using the current main branch and existing Webpack build. In Supabase Authentication > URL Configuration set Site URL to the same origin; allowlist only the exact /auth/confirm URL for this test site. Replace with final HTTPS domain and rebuild when switching domains.

## Email templates
In Supabase Authentication > Email Templates use the following href values inside an anchor. SiteURL must be the configured trusted origin. Do not use arbitrary redirect parameters. The confirmation page requires a POST button before token consumption, avoiding automatic GET consumption by link scanners. Never log token hashes or share invite/reset links. Configure proxy/hosting access-log query redaction for auth routes before launch. Email links are bearer credentials.

Invite user: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite
Reset password: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery
Confirm signup (only for future approved workflows; keep signup OFF): {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email

Ensure the email sender is configured and can deliver to the test administrator; Supabase default email service has restricted recipients and rate limits. Configure a verified custom SMTP sender if required. Do not auto-confirm real users to work around email delivery.

## First test administrator
1. In Supabase Authentication > Users, use Invite user for an adult email address you control. Do not use a student's email. Copy the new Auth UUID from Users, not the project ID. An invitation confirms ownership after the recipient follows the email link.
2. In SQL Editor as postgres, substitute that exact UUID into the following statement. Run once only; it intentionally fails if a profile already exists. Do not create another admin to bypass MFA.

```sql
INSERT INTO public.profiles (id, role, display_name, is_active)
VALUES ('REPLACE-WITH-INVITED-AUTH-UUID'::uuid, 'admin', 'Test Administrator', true);
```

3. Open the invitation email; verify the destination is your temporary HTTPS domain. Click Confirm and continue, set a unique password (12–72 characters), then sign in at /access.
4. The admin is routed to /auth/mfa. Click Set up authenticator, manually enter the displayed time-based setup key into your authenticator app, and verify its six-digit code. Never share the key. After verification /dashboard/admin becomes accessible.
5. Sign out, sign in again and confirm a new MFA challenge is required. Test wrong codes, direct role URL access, deactivation, missing profile, invalid and expired email links, and password recovery. Test real sessions with separate adult test users for student, parent and teacher roles before enrolling anyone.

## Controlled provisioning and security boundaries
The trusted Supabase dashboard operator invites users and provisions verified role/relationship rows using existing RLS schema. No app endpoint can create a role or write to profiles/relationships. Admin dashboard is read-only. Do not insert raw auth.users rows for real accounts. Staff MFA is TOTP only; verified existing factors block new enrollment at aal1. For lost factors, require a separate verified operator-led recovery procedure (not implemented). Do not remove MFA casually. Use Supabase rate limits and add bot/abuse protections before launch. Password update enforces MFA if any verified factor exists, then signs out globally; already-issued access JWTs can remain valid until expiry.

## Request flow
Server actions perform password sign-in, invite/recovery token verification, password update, and sign-out. Next.js server actions use same-origin checks. Auth session cookies are HttpOnly, Secure in production, SameSite Lax, refreshed by the existing proxy. Server-side getUser and signed getClaims are used on protected routes; active role comes from a user-scoped RLS query, not form input or metadata. The teacher/admin dashboard requires aal2. RLS independently restricts records, including directly-called APIs. No shared caching on authentication and dashboard paths. The browser helper from the connection foundation is not used; the server-only session design requires review before adding browser auth.

The connection probe and SQL smoke test do not replace real end-to-end auth testing. No real student data, consent workflow, automated invite administration, billing, assessment records or AI processing are implemented here. Keep enrollment closed until consent and privacy, security, rate limits, monitoring, backup and deployment verification are complete.

References: https://supabase.com/docs/guides/auth/passwords ; https://supabase.com/docs/guides/auth/auth-email-templates ; https://supabase.com/docs/guides/auth/auth-mfa/totp
