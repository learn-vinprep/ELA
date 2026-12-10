# Phase 1 security boundaries and future implementation

This release exposes only public demo content and a minimal health response. No credentials, authentication, role authorization, payments, AI processing or user records exist. Dashboard URLs do not grant permissions. Do not collect student data until the following controls are implemented and verified.

- Integrate Supabase Auth with server-side session verification, secure session handling, email verification, password reset and staff MFA.
- Assign roles server-side; prevent self-elevation. Enforce row-level policies for student ownership, verified parent-child relationships, and teacher assignments. Verify authorization on every sensitive route and action.
- Store secrets in hosting environment variables; only intentionally public keys can use NEXT_PUBLIC_. Never commit credentials, log tokens, or expose privileged service keys.
- Verify PayPal webhook signatures and subscription state on the server. Keep AI API calls server-side, rate limited, and data minimized.
- Review US children's privacy and parental consent obligations, retention, deletion, school agreements, AI provider processing, and accessibility before enrollment.
- Review dependency advisories, lock dependencies, run production build and smoke tests, configure monitoring, security headers and abuse protections before public launch. Noindex is not access control.

No live integrations are enabled in Phase 1.
