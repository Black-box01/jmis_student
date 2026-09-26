The module is a Next.js App Router client application organized into four layers:
- `supabaseClient.js` — single Supabase client instance built from `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `utils/` — shared runtime helpers: `studentScope.js` implements the custom token-based session (localStorage with cross-tab `storage` event propagation), `authUtils.js` provides role predicates for admin/teacher/dev/secretary against `jmis_*auth` tables, plus `chatApi`, `photo`, `subjectUtils`.
- `api/` — fire-and-forget side-effect services (`auditLog.js` writes to `jmis_auditlogs` without awaiting; `emailNotificationService.js` POSTs to `/api/send-email`).
- `components/` — shell/layout layer (`StudentShell.jsx` exposes `StudentContext` with `{student, settings, signOut, reload}` and a collapsible sidebar navigation) plus chat/login components.
- `pages_components/` — one React component per route (`StudentHome`, `StudentAssignments`, `StudentAttendance`, `StudentResultCheck`, etc.), each consuming `StudentContext` and querying Supabase directly.

Dependency direction is strictly inward: pages → components/utils/api → supabaseClient. There is no Redux/store; state lives in component state or the `StudentContext`. Student auth bypasses Supabase Auth entirely, using a plain `jmis_student.token` stored in localStorage and revalidated on every scope fetch.