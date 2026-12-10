# VinPrep LEARN — Phase 1 (v0.1.0)

Responsive Next.js foundation for the planned VinPrep learning platform. Original project documentation is preserved verbatim in [README.md.](./README.md.).

## Run locally

Use Node.js 22 and npm. Run `npm install`, `npm run dev`, then open http://localhost:3000. For production validation run `npm run typecheck`, `npm test`, `npm run build`, then `npm start`. No credentials are required. Generate and review package-lock.json on the first successful install, commit it, and use npm ci for reproducible subsequent installs.

## Routes

- / — homepage and curriculum overview
- /preview — dashboard selector
- /preview/student, /preview/parent, /preview/teacher, /preview/admin — public layout previews
- /access — account availability notice
- /api/health — dynamic runtime response

Phase 1 has no user registration, authentication, database, AI calls, payments or student records. Preview roles are not security roles. Do not use this release for real student information. Search indexing is disabled during development. The text wordmark uses brand colors; replace with the approved official logo asset when available.

See [Hostinger deployment](docs/HOSTINGER.md) and [security roadmap](docs/SECURITY.md).

## Supabase connection foundation

See [Supabase setup](docs/SUPABASE.md). SSR helpers and a connection diagnostic at /api/supabase-health are available; enrollment remains closed. Configure the public project URL and publishable key in Hostinger, not in GitHub.

## Identity database migration

See [database setup and RLS smoke tests](docs/DATABASE.md). Apply the migration manually in the selected US project. Enrollment remains closed.

## Phase 5 invitation-only account access

See [AUTHENTICATION.md](docs/AUTHENTICATION.md) for provider configuration, manual test-user provisioning, MFA and recovery. Public signup remains closed. Protected dashboards show only RLS-authorized student records; other learning features remain previews.
