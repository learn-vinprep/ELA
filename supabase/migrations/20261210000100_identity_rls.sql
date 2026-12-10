-- VinPrep LEARN: initial identity and access foundation
-- Apply ONCE to the selected empty US Supabase project as postgres.
-- No real users are created, no existing tables are dropped.
BEGIN;

CREATE SCHEMA vinprep_private;
REVOKE ALL ON SCHEMA vinprep_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA vinprep_private TO authenticated;

CREATE TYPE public.vinprep_role AS ENUM ('student','parent','teacher','admin');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.vinprep_role NOT NULL,
  display_name text CHECK (char_length(display_name) BETWEEN 1 AND 100),
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, role)
);

CREATE TABLE public.students (
  id uuid PRIMARY KEY,
  role public.vinprep_role NOT NULL DEFAULT 'student' CHECK (role = 'student'),
  grade_level smallint CHECK (grade_level BETWEEN 0 AND 12),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (id, role) REFERENCES public.profiles(id, role) ON DELETE CASCADE
);

CREATE TABLE public.parent_students (
  parent_id uuid NOT NULL,
  parent_role public.vinprep_role NOT NULL DEFAULT 'parent' CHECK (parent_role = 'parent'),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  verified_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  PRIMARY KEY (parent_id, student_id),
  FOREIGN KEY (parent_id, parent_role) REFERENCES public.profiles(id, role) ON DELETE CASCADE,
  CHECK (revoked_at IS NULL OR revoked_at >= verified_at)
);

CREATE TABLE public.teacher_students (
  teacher_id uuid NOT NULL,
  teacher_role public.vinprep_role NOT NULL DEFAULT 'teacher' CHECK (teacher_role = 'teacher'),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  PRIMARY KEY (teacher_id, student_id),
  FOREIGN KEY (teacher_id, teacher_role) REFERENCES public.profiles(id, role) ON DELETE CASCADE,
  CHECK (revoked_at IS NULL OR revoked_at >= assigned_at)
);

CREATE INDEX parent_students_student_idx ON public.parent_students(student_id);
CREATE INDEX teacher_students_student_idx ON public.teacher_students(student_id);

-- Explicit API grants; even if the project has permissive default grants,
-- ordinary browser sessions receive read access only. No TRUNCATE privileges.
REVOKE ALL ON TABLE public.profiles, public.students, public.parent_students,
  public.teacher_students FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.profiles, public.students, public.parent_students,
  public.teacher_students TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_students ENABLE ROW LEVEL SECURITY;

-- These read-only helpers run as the migration owner (table owner) to avoid
-- recursive RLS lookups. Keep vinprep_private OUT of Data API exposed schemas.
-- Every relation and auth helper is schema-qualified; no dynamic SQL.
CREATE FUNCTION vinprep_private.has_active_role(wanted public.vinprep_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT COALESCE((SELECT auth.jwt()->>'is_anonymous'), 'false') <> 'true'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = wanted AND p.is_active
    );
$$;

CREATE FUNCTION vinprep_private.is_staff_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT vinprep_private.has_active_role('admin')
    AND COALESCE((SELECT auth.jwt()->>'aal'), '') = 'aal2';
$$;

CREATE FUNCTION vinprep_private.can_read_student(target_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.students s
    JOIN public.profiles p ON p.id = s.id
    WHERE s.id = target_id AND p.is_active
  ) AND (
    (vinprep_private.has_active_role('student') AND target_id = (SELECT auth.uid()))
    OR (vinprep_private.has_active_role('parent') AND EXISTS (
      SELECT 1 FROM public.parent_students ps
      WHERE ps.parent_id = (SELECT auth.uid()) AND ps.student_id = target_id
        AND ps.revoked_at IS NULL
    ))
    OR (vinprep_private.has_active_role('teacher')
      AND COALESCE((SELECT auth.jwt()->>'aal'), '') = 'aal2'
      AND EXISTS (
        SELECT 1 FROM public.teacher_students ts
        WHERE ts.teacher_id = (SELECT auth.uid()) AND ts.student_id = target_id
          AND ts.revoked_at IS NULL
      ))
  );
$$;

REVOKE ALL ON FUNCTION vinprep_private.has_active_role(public.vinprep_role),
  vinprep_private.is_staff_admin(), vinprep_private.can_read_student(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION vinprep_private.has_active_role(public.vinprep_role),
  vinprep_private.is_staff_admin(), vinprep_private.can_read_student(uuid)
  TO authenticated;

CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated
USING (
  (id = (SELECT auth.uid()) AND is_active
    AND COALESCE((SELECT auth.jwt()->>'is_anonymous'), 'false') <> 'true')
  OR (SELECT vinprep_private.is_staff_admin())
  OR (role = 'student' AND vinprep_private.can_read_student(id))
);

CREATE POLICY students_read ON public.students FOR SELECT TO authenticated
USING ((SELECT vinprep_private.is_staff_admin()) OR vinprep_private.can_read_student(id));

CREATE POLICY parent_links_read ON public.parent_students FOR SELECT TO authenticated
USING (
  (SELECT vinprep_private.is_staff_admin())
  OR (parent_id = (SELECT auth.uid()) AND revoked_at IS NULL
      AND vinprep_private.has_active_role('parent')
      AND vinprep_private.can_read_student(student_id))
);

CREATE POLICY teacher_links_read ON public.teacher_students FOR SELECT TO authenticated
USING (
  (SELECT vinprep_private.is_staff_admin())
  OR (teacher_id = (SELECT auth.uid()) AND revoked_at IS NULL
      AND vinprep_private.has_active_role('teacher')
      AND vinprep_private.can_read_student(student_id))
);

-- No INSERT, UPDATE or DELETE grants/policies for browser roles.
-- No signup trigger: an Auth identity alone gains no application permissions.
-- Provision and verify relationships via a trusted administrator only.
COMMIT;
