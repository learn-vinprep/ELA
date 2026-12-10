# Security boundaries and future implementation

This release exposes only public demo content and a minimal health response. Supabase SSR client helpers and session refresh are available when configured, but no enrollment or login UI, protected user records, role authorization, payments or AI processing exist. Dashboard URLs do not grant permissions. Do not collect student data until the following controls are implemented and verified.

- Integrate Supabase Auth with server-side session verification, secure session handling, email verification, password reset and staff MFA.
- Assign roles server-side; prevent self-elevation. Enforce row-level policies for student ownership, verified parent-child relationships, and teacher assignments. Verify authorization on every sensitive route and action.
- Store secrets in hosting environment variables; only intentionally public keys can use NEXT_PUBLIC_. Never commit credentials, log tokens, or expose privileged service keys.
- Verify PayPal webhook signatures and subscription state on the server. Keep AI API calls server-side, rate limited, and data minimized.
- Review US children's privacy and parental consent obligations, retention, deletion, school agreements, AI provider processing, and accessibility before enrollment.
- Review dependency advisories, lock dependencies, run production build and smoke tests, configure monitoring, security headers and abuse protections before public launch. Noindex is not access control.

The Supabase connection diagnostic does not authorize any user. See SUPABASE.md. Disable public signups in the Supabase dashboard until the enrollment and RLS controls are ready.

The initial identity migration now exists in GitHub; it is not automatically applied to the hosted database. See [DATABASE.md](DATABASE.md) for setup, access policy, and testing. Public signup must remain disabled at the provider and app.

Phase 5 adds server-only invite/password/recovery/MFA flows and protected read-only dashboards. See AUTHENTICATION.md for the remaining live configuration and end-to-end tests. No public signup or automatic privileged provisioning is implemented.
