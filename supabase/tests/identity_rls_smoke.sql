-- VinPrep RLS smoke tests. Run ONLY after migration on empty development project.
-- Synthetic adult QA fixtures are inserted in a transaction and rolled back.
-- If any assertion fails the transaction aborts; do not enable enrollment.
BEGIN;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.profiles) OR EXISTS (SELECT 1 FROM auth.users) THEN
    RAISE EXCEPTION 'Use an empty development project for this fixture test';
  END IF;
END $$;

INSERT INTO auth.users (id,email,aud,role) VALUES
('10000000-0000-4000-8000-000000000001', 'vinprep-rls-s1@example.invalid', 'authenticated', 'authenticated'),
('10000000-0000-4000-8000-000000000002', 'vinprep-rls-s2@example.invalid', 'authenticated', 'authenticated'),
('10000000-0000-4000-8000-000000000003', 'vinprep-rls-s3@example.invalid', 'authenticated', 'authenticated'),
('10000000-0000-4000-8000-000000000004', 'vinprep-rls-p1@example.invalid', 'authenticated', 'authenticated'),
('10000000-0000-4000-8000-000000000005', 'vinprep-rls-p2@example.invalid', 'authenticated', 'authenticated'),
('10000000-0000-4000-8000-000000000006', 'vinprep-rls-t1@example.invalid', 'authenticated', 'authenticated'),
('10000000-0000-4000-8000-000000000007', 'vinprep-rls-a1@example.invalid', 'authenticated', 'authenticated'),
('10000000-0000-4000-8000-000000000008', 'vinprep-rls-p3@example.invalid', 'authenticated', 'authenticated'),
('10000000-0000-4000-8000-000000000009', 'vinprep-rls-un@example.invalid', 'authenticated', 'authenticated');
INSERT INTO public.profiles (id,role,display_name,is_active) VALUES
('10000000-0000-4000-8000-000000000001','student','Synthetic s1',true),
('10000000-0000-4000-8000-000000000002','student','Synthetic s2',true),
('10000000-0000-4000-8000-000000000003','student','Synthetic s3',false),
('10000000-0000-4000-8000-000000000004','parent','Synthetic p1',true),
('10000000-0000-4000-8000-000000000005','parent','Synthetic p2',true),
('10000000-0000-4000-8000-000000000006','teacher','Synthetic t1',true),
('10000000-0000-4000-8000-000000000007','admin','Synthetic a1',true),
('10000000-0000-4000-8000-000000000008','parent','Synthetic p3',false);
INSERT INTO public.students (id,grade_level) VALUES
('10000000-0000-4000-8000-000000000001',7),('10000000-0000-4000-8000-000000000002',8),('10000000-0000-4000-8000-000000000003',9);
INSERT INTO public.parent_students (parent_id,student_id,revoked_at) VALUES
('10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000001',NULL),
('10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000003',NULL),
('10000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000002',now()),
('10000000-0000-4000-8000-000000000008','10000000-0000-4000-8000-000000000001',NULL);
INSERT INTO public.teacher_students (teacher_id,student_id,revoked_at) VALUES
('10000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000002',NULL),
('10000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000001',now());

-- Reject mismatched relationship roles even when a trusted operator inserts.
DO $$
BEGIN
  BEGIN
    INSERT INTO public.parent_students(parent_id,student_id)
    VALUES ('10000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000001');
    RAISE EXCEPTION 'wrong-role parent relationship accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
END $$;

SET LOCAL ROLE anon;
DO $$
DECLARE tab text;
BEGIN
  FOREACH tab IN ARRAY ARRAY['profiles','students','parent_students','teacher_students'] LOOP
    BEGIN
      EXECUTE format('SELECT 1 FROM public.%I LIMIT 1',tab);
      RAISE EXCEPTION 'anon read allowed on %',tab;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
  END LOOP;
END $$;
RESET ROLE;

SET LOCAL ROLE authenticated;

-- student sees self only
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 1 THEN RAISE EXCEPTION 'student sees self only: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 1 THEN RAISE EXCEPTION 'student sees self only: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'student sees self only: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'student sees self only: teacher_students'; END IF;


END $$;

-- unlinked student sees self only
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 1 THEN RAISE EXCEPTION 'unlinked student sees self only: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 1 THEN RAISE EXCEPTION 'unlinked student sees self only: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'unlinked student sees self only: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'unlinked student sees self only: teacher_students'; END IF;


END $$;

-- inactive student sees nothing
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 0 THEN RAISE EXCEPTION 'inactive student sees nothing: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 0 THEN RAISE EXCEPTION 'inactive student sees nothing: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'inactive student sees nothing: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'inactive student sees nothing: teacher_students'; END IF;


END $$;

-- parent sees only active linked child
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 2 THEN RAISE EXCEPTION 'parent sees only active linked child: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 1 THEN RAISE EXCEPTION 'parent sees only active linked child: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 1 THEN RAISE EXCEPTION 'parent sees only active linked child: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'parent sees only active linked child: teacher_students'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.students WHERE id = '10000000-0000-4000-8000-000000000001') THEN RAISE EXCEPTION 'parent linked child missing'; END IF;

END $$;

-- revoked parent sees no child
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000005',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000005","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 1 THEN RAISE EXCEPTION 'revoked parent sees no child: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 0 THEN RAISE EXCEPTION 'revoked parent sees no child: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'revoked parent sees no child: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'revoked parent sees no child: teacher_students'; END IF;


END $$;

-- inactive parent sees nothing
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000008',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000008","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 0 THEN RAISE EXCEPTION 'inactive parent sees nothing: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 0 THEN RAISE EXCEPTION 'inactive parent sees nothing: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'inactive parent sees nothing: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'inactive parent sees nothing: teacher_students'; END IF;


END $$;

-- teacher without MFA sees own profile only
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000006',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000006","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 1 THEN RAISE EXCEPTION 'teacher without MFA sees own profile only: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 0 THEN RAISE EXCEPTION 'teacher without MFA sees own profile only: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'teacher without MFA sees own profile only: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'teacher without MFA sees own profile only: teacher_students'; END IF;


END $$;

-- teacher with MFA sees assigned student only
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000006',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000006","role":"authenticated","aal":"aal2","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 2 THEN RAISE EXCEPTION 'teacher with MFA sees assigned student only: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 1 THEN RAISE EXCEPTION 'teacher with MFA sees assigned student only: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'teacher with MFA sees assigned student only: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 1 THEN RAISE EXCEPTION 'teacher with MFA sees assigned student only: teacher_students'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.students WHERE id = '10000000-0000-4000-8000-000000000002') THEN RAISE EXCEPTION 'teacher assigned child missing'; END IF;
END $$;

-- admin without MFA sees own profile only
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000007',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000007","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 1 THEN RAISE EXCEPTION 'admin without MFA sees own profile only: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 0 THEN RAISE EXCEPTION 'admin without MFA sees own profile only: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'admin without MFA sees own profile only: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'admin without MFA sees own profile only: teacher_students'; END IF;


END $$;

-- admin with MFA sees all fixtures
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000007',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000007","role":"authenticated","aal":"aal2","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 8 THEN RAISE EXCEPTION 'admin with MFA sees all fixtures: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 3 THEN RAISE EXCEPTION 'admin with MFA sees all fixtures: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 4 THEN RAISE EXCEPTION 'admin with MFA sees all fixtures: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 2 THEN RAISE EXCEPTION 'admin with MFA sees all fixtures: teacher_students'; END IF;


END $$;

-- unprovisioned user sees nothing
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000009',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000009","role":"authenticated","aal":"aal1","is_anonymous":false}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 0 THEN RAISE EXCEPTION 'unprovisioned user sees nothing: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 0 THEN RAISE EXCEPTION 'unprovisioned user sees nothing: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'unprovisioned user sees nothing: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'unprovisioned user sees nothing: teacher_students'; END IF;


END $$;

-- anonymous identity is denied despite profile
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal1","is_anonymous":true}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.profiles) <> 0 THEN RAISE EXCEPTION 'anonymous identity is denied despite profile: profiles'; END IF;
  IF (SELECT count(*) FROM public.students) <> 0 THEN RAISE EXCEPTION 'anonymous identity is denied despite profile: students'; END IF;
  IF (SELECT count(*) FROM public.parent_students) <> 0 THEN RAISE EXCEPTION 'anonymous identity is denied despite profile: parent_students'; END IF;
  IF (SELECT count(*) FROM public.teacher_students) <> 0 THEN RAISE EXCEPTION 'anonymous identity is denied despite profile: teacher_students'; END IF;


END $$;

-- Every browser role is read-only; test privileges and actual write attempts.
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000007',true);
SELECT set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000007","role":"authenticated","aal":"aal2","is_anonymous":false}',true);
DO $$
DECLARE tab text; privilege_name text;
BEGIN
  FOREACH tab IN ARRAY ARRAY['profiles','students','parent_students','teacher_students'] LOOP
    FOREACH privilege_name IN ARRAY ARRAY['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] LOOP
      IF has_table_privilege('authenticated','public.'||tab,privilege_name)
        OR has_table_privilege('anon','public.'||tab,privilege_name) THEN
        RAISE EXCEPTION 'unexpected % privilege on %',privilege_name,tab;
      END IF;
    END LOOP;
  END LOOP;
  BEGIN
    UPDATE public.profiles SET role='admin' WHERE id='10000000-0000-4000-8000-000000000001';
    RAISE EXCEPTION 'browser role update allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.parent_students(parent_id,student_id) VALUES ('10000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000001');
    RAISE EXCEPTION 'browser relationship insert allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    DELETE FROM public.teacher_students WHERE teacher_id='10000000-0000-4000-8000-000000000006';
    RAISE EXCEPTION 'browser relationship delete allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;
SELECT 'PASS: role isolation, revocation, MFA and write-denial checks' AS result;
ROLLBACK;
