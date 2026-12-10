# VinPrep LEARN identity schema and RLS

## Before applying

Use only vinprep-learn-usa (North Virginia), not the Tokyo project. Confirm that the application's /api/supabase-health endpoint returns connected. In Supabase Authentication > configuration/sign-in settings turn off Allow new users to sign up and Allow anonymous sign-ins; leave email confirmation enabled. These settings are managed outside SQL. Keep vinprep_private out of Data API exposed schemas. Do not enable enrollment or store real student data. Use an empty development project for the supplied fixture test.

## Apply once through SQL Editor

1. Open the US project > SQL Editor > New query. Copy the entire `supabase/migrations/20261210000100_identity_rls.sql` file from GitHub (Raw or copy raw file) into the editor. Confirm the SQL role is postgres.
2. Click Run. The migration is transactional; any error aborts the migration. It deliberately fails on conflicting object names rather than silently replacing existing objects. Do not run a second time or drop tables to fix an error.
3. In Table Editor, verify profiles, students, parent_students and teacher_students exist and have RLS enabled. All should initially be empty.
4. In a new query run the entire `supabase/tests/identity_rls_smoke.sql` file. This test uses plain PostgreSQL SQL, not pgTAP. It inserts synthetic fixtures only inside a transaction and ends with ROLLBACK. Run it only on an empty project with no existing auth.users or profiles. A successful test produces a PASS row before rollback (the editor may display only the final rollback status); on error, copy the first error and do not enroll anyone. If necessary, run ROLLBACK in the same session. Verify the four tables and Auth users remain empty afterwards.
5. Manual SQL Editor execution does not automatically register a migration in Supabase CLI migration history. Save the execution record and, if later adopting CLI deployments, reconcile the migration history with the CLI's migration repair command only after verifying the schema. Do not apply the same migration again blindly.

## Security model

Profiles are manually provisioned for existing Auth UUIDs. An Auth user without an active profile has no application data access. No trigger trusts signup metadata or creates roles. Roles are single-valued and inactive by default. Grade 0 is kindergarten; grade may be null. Relationship rows are created only by trusted operators after verifying the parent/teacher relationship; revoked links do not confer access. Foreign keys require the correct profile role. Active students see their own record. Parents see only active linked students. Teachers see only active assigned students after MFA (aal2). Administrators with aal2 may read all four tables including inactive/revoked rows; without MFA they see only their active own profile. Staff may not write through the browser at any assurance level. Anonymous users have no table grants. No writes are granted to authenticated users. Profiles include only optional display name, role, activation status and timestamps; students include grade, not contact details or birth dates.

The migration owner can bypass RLS; SQL Editor and service-role operations are privileged and are not evidence that RLS works. Never expose service credentials. The private helper functions are read-only SECURITY DEFINER with a fixed empty search_path, fully qualified relations and explicit EXECUTE grants. Do not expose the helper schema in the Data API. Do not change these helpers into general-purpose privileged RPCs.

## Future provisioning and privacy

Use only synthetic adult test accounts until consent, privacy review, user lifecycle, staff MFA enrollment, audit logging, retention and deletion procedures, authenticated API tests and secure app routes are ready. Do not insert real Auth users through raw SQL; use the trusted Supabase Auth administrative workflow when that feature is implemented. This migration does not implement the registration/login UI or manage hosted Auth configuration. The existing /access page remains closed. No payments, AI, assessment data, or real student accounts are introduced. The SQL smoke suite emulates JWT claims and does not test actual JWT signature validation or browser sessions; test those through the application separately.

References:
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/auth/general-configuration
- https://supabase.com/docs/guides/auth/auth-mfa
