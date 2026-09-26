---
kind: error_handling
name: Client-Side Error Handling with Toasts, Fire-and-Forget Logging, and Result Objects
category: error_handling
scope:
    - '**'
source_files:
    - src/api/auditLog.js
    - src/api/emailNotificationService.js
    - src/components/Chat.jsx
    - src/components/StudentLogin.jsx
    - src/components/StudentShell.jsx
    - src/utils/authUtils.js
    - src/pages_components/StudentProfile.jsx
    - src/pages_components/StudentResultCheck.jsx
---

## Overview

This Next.js student portal uses a lightweight, client-side error handling strategy centered on three patterns: (1) `try/catch` blocks around async operations that surface user-facing errors via `react-toastify`, (2) fire-and-forget side effects that swallow failures so they never break the UI, and (3) structured result objects (`{ success, error, ... }`) returned from service functions instead of throwing. There is no centralized error class hierarchy, no custom error types, no global error boundary, and no `throw new Error` usage in application code.

## Key Patterns

### 1. User-facing errors → `toast.error(...)`
User-triggered actions (login, sending messages, editing/deleting messages, uploading attachments, copying clipboard, profile updates, result checks) wrap their async calls in `try/catch` and call `toast.error(e.message || "fallback message")`. This is the primary way end users are notified of failures. Examples:
- `src/components/Chat.jsx`: every mutation (`openConversation`, `sendMessage`, `editMessage`, `deleteMessage`, `uploadAttachment`) catches and shows a toast.
- `src/components/StudentLogin.jsx`: validates inputs and shows toasts for missing name/token or sign-in failure.
- `src/pages_components/StudentProfile.jsx`, `StudentResultCheck.jsx`: input validation and API failures surfaced via toasts.

### 2. Background / non-blocking errors → `console.warn` / `console.error`
Non-critical operations log failures but do not interrupt the user flow:
- `src/api/auditLog.js`: explicitly documented as fire-and-forget — `NEVER throws into user flows: audit failures must not break the app`. All Supabase inserts are wrapped in `.then().catch()` plus an outer `try/catch`, logging via `console.warn('[audit] ...')`. Dev emails are intentionally excluded.
- `src/api/emailNotificationService.js`: returns `{ success: false, error, details }` on failure and logs via `console.error('❌ Error sending email:', ...)`. Missing recipients return `{ success: false, error: 'No email recipients configured' }` rather than throwing.
- `src/components/Chat.jsx`: polling `getMessages` silently swallows errors (`catch (_) {}`) to keep the chat list alive even when the network drops.

### 3. Service functions return result objects, not throw
The email notification service consistently returns a plain object with a `success` flag and an `error` field, letting callers decide how to handle it. This avoids propagating exceptions through the component layer.

### 4. Graceful degradation with `Promise.allSettled`
`src/utils/authUtils.js` uses `Promise.allSettled` to query multiple auth tables concurrently; individual table failures resolve to empty arrays (`unwrap` treats rejected or errored results as `[]`). This ensures role resolution never fails because one table is missing or down.

### 5. No custom error types or sentinel values
There are no domain-specific error classes, no exported error constants, and no `throw new Error` statements in application code. Errors are either caught locally and converted to toasts, logged, or wrapped in result objects.

### 6. No global error boundaries or middleware
There is no `_error.tsx`, `ErrorBoundary` component, or server-side error middleware visible in the repository. Errors are handled at the point of origin within components and utility modules.

## Architecture & Conventions

| Area | Convention | Enforcement Source |
|---|---|---|
| UI errors | Wrap async calls in `try/catch`; show `toast.error(message)` | Observed across all interactive components |
| Side effects | Never let failures propagate; use fire-and-forget + `console.warn` | Explicit comment in `auditLog.js` |
| Service APIs | Return `{ success, error, ... }` objects instead of throwing | `emailNotificationService.js` pattern |
| Data fetching | Use `Promise.allSettled` for optional/parallel queries | `authUtils.js` |
| Local storage | Catch and log failures without breaking flow | `StudentResultCheck.jsx` localStorage writes |
| Network errors | Fall back gracefully (e.g., silent polling retries) | Chat polling `catch (_) {}` |

## Constraints

- Audit logging **must not** throw into user flows — failures are swallowed and warned. (Documented in `src/api/auditLog.js`.)
- Email notifications must not crash the caller; failures return a result object with `success: false`. (Enforced by implementation in `emailNotificationService.js`.)
- Auth role loading tolerates missing tables; a failed table query resolves to an empty array. (Enforced by `Promise.allSettled` + `unwrap` in `authUtils.js`.)
- No `throw new Error` is used in application code paths — errors are always caught at the source.