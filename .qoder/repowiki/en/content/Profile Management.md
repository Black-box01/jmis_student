# Profile Management

<cite>
**Referenced Files in This Document**
- [StudentProfile.jsx](file://src/pages_components/StudentProfile.jsx)
- [photo.js](file://src/utils/photo.js)
- [auditLog.js](file://src/api/auditLog.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [page.jsx (profile route)](file://app/(student)/profile/page.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
- [ResultCardComponent.tsx](file://src/pages_components/ResultCardComponent.tsx)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Security and Privacy Considerations](#security-and-privacy-considerations)
10. [Conclusion](#conclusion)

## Introduction
This document explains the student profile management system implemented in the student portal. It focuses on how students edit their contact information, how profile photos are resolved and displayed, how changes are persisted to Supabase, and how audit logging tracks updates. It also covers form validation, error handling, user feedback, security considerations for profile data and file uploads, and how profile data is consumed by other parts of the application such as the home dashboard and result card views.

## Project Structure
The profile feature is a client-side Next.js page that renders the StudentProfile component within the student shell. The shell provides authentication context and navigation. Photo resolution is handled by a utility that computes public URLs from Supabase Storage. Audit logs are recorded via a helper that writes to an audit table without blocking UI flows.

```mermaid
graph TB
A["Next.js Route<br/>app/(student)/profile/page.jsx"] --> B["StudentProfile Component<br/>src/pages_components/StudentProfile.jsx"]
B --> C["Supabase Client<br/>src/supabaseClient.js"]
B --> D["Photo URL Utility<br/>src/utils/photo.js"]
B --> E["Audit Logger<br/>src/api/auditLog.js"]
B --> F["Student Shell Context<br/>src/components/StudentShell.jsx"]
F --> G["Student Scope & Session<br/>src/utils/studentScope.js"]
```

**Diagram sources**
- [page.jsx (profile route):1-8](file://app/(student)/profile/page.jsx#L1-L8)
- [StudentProfile.jsx:1-156](file://src/pages_components/StudentProfile.jsx#L1-L156)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [photo.js:1-17](file://src/utils/photo.js#L1-L17)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [page.jsx (profile route):1-8](file://app/(student)/profile/page.jsx#L1-L8)
- [StudentProfile.jsx:1-156](file://src/pages_components/StudentProfile.jsx#L1-L156)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Core Components
- StudentProfile: Renders account details and editable contact fields; persists updates to Supabase; triggers audit logging and user feedback.
- photo.js: Resolves a student’s passport image to a displayable URL using Supabase Storage or existing full URLs.
- auditLog.js: Inserts audit entries into jmis_auditlogs without blocking UI; excludes developer accounts.
- supabaseClient.js: Provides the configured Supabase client instance.
- StudentShell: Provides the signed-in student context, session lifecycle, and global toast notifications.
- studentScope.js: Manages local session storage, authenticates name+token, and resolves full scope including settings.

**Section sources**
- [StudentProfile.jsx:1-156](file://src/pages_components/StudentProfile.jsx#L1-L156)
- [photo.js:1-17](file://src/utils/photo.js#L1-L17)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Architecture Overview
The profile page composes UI state with a context-driven student record. Updates are sent directly to Supabase, then audited asynchronously. Photos are resolved on demand using the photo utility. Toast notifications provide immediate user feedback.

```mermaid
sequenceDiagram
participant U as "User"
participant P as "StudentProfile"
participant S as "Supabase Client"
participant A as "Audit Logger"
participant T as "Toast"
U->>P : Edit contact fields and click Save
P->>S : Update jmis_student row (contact fields)
S-->>P : Success or Error
alt Success
P->>A : logAction({ email, role, action, targetTable, recordId, details })
A-->>P : Fire-and-forget insert
P->>T : Show success message
P->>P : Reload scope to refresh UI
else Error
P->>T : Show error message
end
```

**Diagram sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### StudentProfile: Editing Contact Information and Account Details
- Data source: The component reads the current student object from the StudentContext provided by the shell. Immutable identity fields (name, class) are displayed but not editable.
- Editable fields: sex, email, parentcontact, address. These are bound to local form state and submitted on save.
- Persistence: On save, the component issues a Supabase update to the jmis_student table filtered by the student id. Errors surface as toast messages.
- Audit logging: On successful update, it calls the audit logger with actor email, role, action type, target table, record id, and a details object listing changed fields.
- User feedback: Uses toast notifications for success and error states; disables the save button while saving.
- Token copy: Provides a safe way to copy the access token to clipboard with feedback and fallback messaging.

```mermaid
flowchart TD
Start(["Save Profile"]) --> SetSaving["Set saving state"]
SetSaving --> UpdateDB["Update jmis_student with contact fields"]
UpdateDB --> DBOK{"Update succeeded?"}
DBOK --> |No| ShowError["Show error toast"]
DBOK --> |Yes| LogAudit["logAction(...) fire-and-forget"]
LogAudit --> ShowSuccess["Show success toast"]
ShowSuccess --> Reload["Reload scope to refresh UI"]
Reload --> End(["Done"])
ShowError --> End
```

**Diagram sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

**Section sources**
- [StudentProfile.jsx:21-68](file://src/pages_components/StudentProfile.jsx#L21-L68)
- [StudentProfile.jsx:80-152](file://src/pages_components/StudentProfile.jsx#L80-L152)

### Photo Management: Resolution and Display
- Resolution logic: The photo utility handles both bare filenames stored in the passport field and legacy full URLs. For filenames, it requests a public URL from the Supabase Storage bucket named passport. If resolution fails, it returns null.
- Display behavior: The profile page shows the resolved photo if available; otherwise, it falls back to a placeholder icon. An onError handler hides broken images gracefully.
- Cross-component usage: The same utility is used elsewhere (e.g., home dashboard) to consistently render student photos.

```mermaid
flowchart TD
Input["passport value"] --> CheckEmpty{"Is empty?"}
CheckEmpty --> |Yes| Null["Return null"]
CheckEmpty --> |No| IsURL{"Is already a URL?"}
IsURL --> |Yes| ReturnURL["Return as-is"]
IsURL --> |No| GetPublic["Request public URL from 'passport' bucket"]
GetPublic --> HasUrl{"Has publicUrl?"}
HasUrl --> |Yes| ReturnPub["Return publicUrl"]
HasUrl --> |No| Null
```

**Diagram sources**
- [photo.js:7-16](file://src/utils/photo.js#L7-L16)

**Section sources**
- [photo.js:1-17](file://src/utils/photo.js#L1-L17)
- [StudentProfile.jsx:38-90](file://src/pages_components/StudentProfile.jsx#L38-L90)
- [StudentHome.jsx:60-72](file://src/pages_components/StudentHome.jsx#L60-L72)

### Audit Logging System
- Purpose: Record who changed what, when, and where, without impacting user experience.
- Behavior: The logger attempts to write to jmis_auditlogs and ignores failures so UI remains responsive. Developer emails are excluded from logging.
- Usage in profile: On successful profile update, it logs the actor, role, action, target table, record id, and a details object indicating which fields were updated.

```mermaid
classDiagram
class AuditLogger {
+logAction(supabase, entry) void
-DEV_EMAILS_EXCLUDED : string[]
}
class StudentProfile {
+saveProfile() void
}
StudentProfile --> AuditLogger : "calls on success"
```

**Diagram sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)

**Section sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)

### Integration with Supabase for Data Persistence
- Client configuration: The Supabase client is created from environment variables for URL and anon key.
- Profile updates: Directly updates the jmis_student table using the student id from context.
- Session and scope: The shell uses studentScope utilities to authenticate and resolve the current student record and settings, ensuring consistent data across the app.

```mermaid
graph LR
SC["Supabase Client<br/>supabaseClient.js"] --> SP["StudentProfile.jsx"]
SS["StudentShell.jsx"] --> ST["studentScope.js"]
ST --> SC
SP --> SC
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [studentScope.js:60-110](file://src/utils/studentScope.js#L60-L110)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)

### Form Validation, Error Handling, and User Feedback
- Validation: Fields are standard HTML inputs/selects with required attributes where applicable. No custom client-side validation beyond browser defaults is implemented in this component.
- Error handling: Network or database errors from Supabase updates are caught and shown via toast notifications.
- User feedback: 
  - Saving state disables the submit button and indicates loading.
  - Success toast confirms updates.
  - Copy token flow provides success and error toasts based on clipboard API availability.

**Section sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [StudentProfile.jsx:40-50](file://src/pages_components/StudentProfile.jsx#L40-L50)

### Relationship Between Profile Data and Other Components
- Home dashboard: Displays the student’s photo using the same photo utility and greets the student by name.
- Result card: Stores and retrieves student passport data alongside results via localStorage for offline-friendly rendering. While it does not edit profile data, it consumes the passport field to show the student’s photo on printed or shared result cards.

```mermaid
graph TB
P["StudentProfile.jsx"] --> DB["jmis_student (Supabase)"]
H["StudentHome.jsx"] --> DB
R["ResultCardComponent.tsx"] --> LS["localStorage (result/passport payloads)"]
H --> P
R --> P
```

**Diagram sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [StudentHome.jsx:60-72](file://src/pages_components/StudentHome.jsx#L60-L72)
- [ResultCardComponent.tsx:113-138](file://src/pages_components/ResultCardComponent.tsx#L113-L138)

**Section sources**
- [StudentHome.jsx:60-72](file://src/pages_components/StudentHome.jsx#L60-L72)
- [ResultCardComponent.tsx:113-138](file://src/pages_components/ResultCardComponent.tsx#L113-L138)

## Dependency Analysis
- StudentProfile depends on:
  - StudentContext for current student data and reload function.
  - Supabase client for direct table updates.
  - Photo utility for resolving display URLs.
  - Audit logger for recording changes.
  - Toast for user feedback.
- StudentShell depends on:
  - studentScope utilities for session management and scope resolution.
  - Supabase client indirectly through scope functions.
- photo.js depends on:
  - Supabase client for storage public URL resolution.
- auditLog.js depends on:
  - Supabase client for inserting audit records.

```mermaid
graph LR
SP["StudentProfile.jsx"] --> CTX["StudentShell.jsx"]
SP --> SUP["supabaseClient.js"]
SP --> PHO["photo.js"]
SP --> AUD["auditLog.js"]
CTX --> SCOPE["studentScope.js"]
PHO --> SUP
AUD --> SUP
```

**Diagram sources**
- [StudentProfile.jsx:1-156](file://src/pages_components/StudentProfile.jsx#L1-L156)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [photo.js:1-17](file://src/utils/photo.js#L1-L17)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [StudentProfile.jsx:1-156](file://src/pages_components/StudentProfile.jsx#L1-L156)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [photo.js:1-17](file://src/utils/photo.js#L1-L17)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Performance Considerations
- Photo resolution: Using getPublicUrl per image is lightweight; caching can be leveraged by browsers automatically. Avoid unnecessary re-renders by memoizing computed values if needed.
- Audit logging: Implemented as fire-and-forget to prevent UI blocking. This ensures responsiveness even if logging fails.
- Data updates: Single-row updates minimize payload size and network overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Profile update fails:
  - Check Supabase connection and permissions for updating jmis_student.
  - Inspect toast error message for details.
  - Verify the student id used in the update matches the logged-in student.
- Photo not showing:
  - Ensure the passport field contains either a valid filename in the passport bucket or a full URL.
  - Confirm the Supabase Storage bucket exists and is publicly accessible for read operations.
  - Broken images trigger a fallback placeholder; check console for errors if needed.
- Audit logs missing:
  - Audit inserts are fire-and-forget; failures do not block UI. Check server logs for audit insertion errors.
  - Developer emails are intentionally excluded from logging.
- Clipboard copy fails:
  - Some environments restrict clipboard access. Provide manual selection and copy instructions as fallback.

**Section sources**
- [StudentProfile.jsx:40-63](file://src/pages_components/StudentProfile.jsx#L40-L63)
- [photo.js:7-16](file://src/utils/photo.js#L7-L16)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Security and Privacy Considerations
- Authentication model: Students sign in using their full name and a secret token stored in jmis_student. The shell validates the token against the database on load and maintains a minimal local session.
- Data protection:
  - Only non-academic contact fields are editable by students; identity fields (name, class, token) are immutable in this view.
  - Access tokens are sensitive; copying to clipboard should be done carefully and only when necessary.
- File upload security:
  - The profile component does not implement photo uploads. Photo resolution assumes files are managed by administrators and stored in a dedicated storage bucket.
  - Ensure Supabase Storage policies restrict uploads to authorized roles and enforce file type/size limits at the storage layer.
- Privacy controls:
  - Public storage URLs expose images to anyone with the link. Restrict bucket policies to allow only necessary public reads and ensure no sensitive metadata is embedded in filenames or paths.
  - Audit logs capture change events but exclude developer accounts to reduce noise and potential privacy exposure.

[No sources needed since this section provides general guidance]

## Conclusion
The student profile management system provides a focused interface for students to maintain their contact information while preserving immutable identity fields. It integrates tightly with Supabase for persistence, uses a robust photo resolution utility for consistent image display, and records changes via an unobtrusive audit logging mechanism. The design emphasizes resilience (fire-and-forget logging), clear user feedback (toasts), and secure interactions (token-based authentication and controlled edits). Other components consume the same profile data to present consistent student information across the portal.