---
kind: logging_system
name: Console-based logging with fire-and-forget audit trail
category: logging_system
scope:
    - '**'
source_files:
    - src/api/auditLog.js
    - src/pages_components/StudentProfile.jsx
    - src/api/emailNotificationService.js
    - src/components/Chat.jsx
    - src/components/StudentLogin.jsx
    - src/components/StudentShell.jsx
    - src/pages_components/ResultCardComponent.tsx
    - package.json
---

## What system/approach is used

The application has **no dedicated logging framework or centralized logger**. All runtime output goes through the browser's native `console` API (`console.log`, `console.warn`, `console.error`). There is no custom logger module, no log-level configuration, and no structured log formatter. The only purpose-built logging facility is a small fire-and-forget audit helper in `src/api/auditLog.js` that writes user actions to the Supabase table `jmis_auditlogs`.

## Key files and packages

- `src/api/auditLog.js` — the sole dedicated logging utility; exports `logAction(supabase, entry)` which inserts an audit record into `jmis_auditlogs`. It explicitly excludes developer emails via `DEV_EMAILS_EXCLUDED` and treats failures as non-fatal (fire-and-forget).
- `src/pages_components/StudentProfile.jsx` — imports and calls `logAction`, showing how the audit helper is consumed from UI code.
- `src/api/emailNotificationService.js` — uses `console.log` / `console.warn` / `console.error` for operational tracing of email sending (recipient list, subject, response status, message id, errors).
- `src/components/Chat.jsx`, `src/components/StudentLogin.jsx`, `src/components/StudentShell.jsx`, `src/pages_components/ResultCardComponent.tsx` — scattered `console.error` / `console.warn` / `console.log` calls around error paths and debugging statements.
- `package.json` — no logging library declared as a dependency; the only logging-related package present is the transitive `debug` dependency pulled in by other libraries, never imported by application code.

## Architecture and conventions

- **No central logger**: each module logs directly via `console.*`; there is no shared logger instance, no log rotation, no sink abstraction.
- **Audit trail as a separate concern**: `auditLog.js` is the only place where application events are persisted beyond the console. It follows a fire-and-forget pattern — the call wraps everything in try/catch and swallows errors so audit failures cannot break user flows. Errors from the insert are surfaced only via `console.warn('[audit] ...')`.
- **Structured-ish fields in audit entries**: when `logAction` is called, entries include typed fields (`email`, `role`, `action`, `targetTable`, `recordId`, `details`) that map to columns on the `jmis_auditlogs` table, giving audit records a consistent shape even though they are not emitted to the console.
- **Developer exclusion**: audit logging intentionally skips developer accounts listed in `DEV_EMAILS_EXCLUDED` and the sentinel `'Unknown User'` email, preventing test/dev noise from polluting the audit table.
- **Error handling convention**: all `console.error` calls wrap caught exceptions from async operations (Supabase calls, scope resolution, routing). Warnings (`console.warn`) are used for recoverable conditions (e.g. missing email recipients, router unavailable).

## Conventions and constraints

Observed conventions (descriptive):
- Audit logging is done exclusively through `logAction` from `src/api/auditLog.js`; ad-hoc audit-style inserts elsewhere were not found.
- Audit calls are fire-and-forget: they are never awaited in UI paths and must not throw into user flows.
- Developer/test emails are filtered out before inserting into `jmis_auditlogs`.
- Console output is unstructured text with optional emoji prefixes (e.g. `📧`, `✅`, `❌`) in `emailNotificationService.js`.
- No log levels are configured at runtime; the distinction between info/warn/error is conveyed purely through the chosen `console.*` method.

Enforced rules (from source comments):
- `auditLog.js` header states: *"NEVER throws into user flows: audit failures must not break the app."* — enforced by wrapping the entire function body in try/catch and using fire-and-forget `.then/.catch` on the Supabase insert.
- `auditLog.js` header also states: *"Developer accounts are intentionally NOT tracked."* — enforced by the `DEV_EMAILS_EXCLUDED` check plus the `'Unknown User'` guard.

Constraints:
- Because this is a client-side Next.js app, there is no server-side log sink; logs go to the browser console and the remote `jmis_auditlogs` table only. There is no mechanism to aggregate, filter, or forward console output.