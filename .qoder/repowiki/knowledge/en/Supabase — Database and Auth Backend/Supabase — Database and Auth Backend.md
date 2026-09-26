---
kind: external_dependency
name: Supabase — Database and Auth Backend
slug: supabase
category: external_dependency
category_hints:
    - vendor_identity
    - sdk_real_api
scope:
    - '**'
---

### Supabase
- Role: Postgres database (schema `public`, table `jmis_student`), authentication token store (`student.token`), and real-time client for the student portal.
- Integration point: `createClient` in `src/supabaseClient.js` using `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; used from `StudentProfile.jsx` to read/update profile fields and from `studentScope.js` to select the logged-in student record including `token`.
- Schema management is done via the **Supabase SQL Editor** (e.g. `alter table public.jmis_student add column ...`) rather than migrations; columns such as `email` are added directly against the `public` schema.
- The student's access credential is stored on the `jmis_student` row as `token` and surfaced through the student scope; it is the sole sign-in credential for students.