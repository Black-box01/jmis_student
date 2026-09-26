# StudentLogin Authentication Form

<cite>
**Referenced Files in This Document**
- [StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [page.jsx (login route)](file://app/login/page.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
- [AdminPages.css](file://src/styles/AdminPages.css)
- [PortalShell.css](file://src/styles/PortalShell.css)
- [page.jsx (root redirect)](file://app/page.jsx)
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
9. [Security Best Practices](#security-best-practices)
10. [Customization Guide](#customization-guide)
11. [Conclusion](#conclusion)

## Introduction
This document explains the StudentLogin authentication component used by the student portal. It covers the token-based login flow, form validation, session creation, error handling, and UI design. It also provides guidance for customizing the login experience and integrating with external authentication providers while following security best practices.

## Project Structure
The student login is implemented as a Next.js client component rendered at the /login route. The login form collects the student’s full name and result access token, validates inputs, authenticates against the database via a utility module, creates a lightweight local session, and redirects to the student dashboard.

```mermaid
graph TB
A["Browser"] --> B["Next.js Route<br/>app/login/page.jsx"]
B --> C["StudentLogin Component<br/>src/components/StudentLogin.jsx"]
C --> D["Authentication Utility<br/>src/utils/studentScope.js"]
D --> E["Database Query<br/>jmis_student"]
C --> F["Local Session Storage<br/>localStorage"]
C --> G["Navigation<br/>/home"]
```

**Diagram sources**
- [page.jsx (login route):1-6](file://app/login/page.jsx#L1-L6)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)
- [page.jsx (root redirect):1-21](file://app/page.jsx#L1-L21)

**Section sources**
- [page.jsx (login route):1-6](file://app/login/page.jsx#L1-L6)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [page.jsx (root redirect):1-21](file://app/page.jsx#L1-L21)

## Core Components
- StudentLogin component: Client-side React component that renders the login form, handles submission, shows loading state, and navigates on success.
- studentScope utilities: Provides authenticateStudent to verify credentials and startStudentSession to persist a lightweight session in localStorage.
- Styles: Shared design tokens and login-specific styles from AdminPages.css and PortalShell.css.

Key responsibilities:
- Validate user input before submission.
- Call authenticateStudent with name and token.
- On success, create a session and navigate to /home.
- On failure or network error, display user-friendly messages.

**Section sources**
- [StudentLogin.jsx:15-41](file://src/components/StudentLogin.jsx#L15-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)
- [AdminPages.css:281-318](file://src/styles/AdminPages.css#L281-L318)
- [PortalShell.css:24-111](file://src/styles/PortalShell.css#L24-L111)

## Architecture Overview
The login flow uses a token-based approach. Students do not have email/password accounts; instead, they use their registered full name and a result access token issued by the school. The token is the authoritative secret used to gate access.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "StudentLogin.jsx"
participant S as "studentScope.js"
participant DB as "Supabase/jmis_student"
participant LS as "localStorage"
participant R as "Router"
U->>L : Enter name + token, submit
L->>L : Validate fields
L->>S : authenticateStudent(name, token)
S->>DB : Query by token and ilike name
DB-->>S : Student row or null
alt Success
S-->>L : Student object
L->>LS : startStudentSession({id, token})
L->>R : Navigate to /home
else Failure
S-->>L : null or throws error
L->>U : Show toast error
end
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)
- [page.jsx (root redirect):11-13](file://app/page.jsx#L11-L13)

## Detailed Component Analysis

### StudentLogin Component
- Inputs: Full name and access token with show/hide toggle.
- Validation: Ensures both fields are non-empty before submission.
- Submission: Calls authenticateStudent, then starts a session and navigates to /home.
- Loading state: Disables submit button and updates text during request.
- Error handling: Displays toast notifications for invalid credentials or network errors.

```mermaid
flowchart TD
Start(["Form Submit"]) --> Validate["Validate name and token"]
Validate --> Valid{"Both fields present?"}
Valid -- No --> ToastErr["Show 'Enter required fields' toast"]
Valid -- Yes --> Auth["Call authenticateStudent(name, token)"]
Auth --> AuthOK{"Auth successful?"}
AuthOK -- No --> ToastFail["Show credential/connection error toast"]
AuthOK -- Yes --> Session["startStudentSession(student)"]
Session --> Redirect["router.replace('/home')"]
ToastErr --> End(["Done"])
ToastFail --> End
Redirect --> End
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)

**Section sources**
- [StudentLogin.jsx:15-98](file://src/components/StudentLogin.jsx#L15-L98)

### Token-Based Authentication Flow
- authenticateStudent queries jmis_student by exact token match and case-insensitive name match.
- Returns the student row if found; otherwise returns null.
- Errors thrown by the query are propagated up to the caller for handling.

```mermaid
flowchart TD
A["authenticateStudent(name, token)"] --> Clean["Trim inputs"]
Clean --> Query["Select from jmis_student where token = ? and ilike name = ? limit 1"]
Query --> Result{"Row found?"}
Result -- Yes --> Return["Return student object"]
Result -- No --> Null["Return null"]
```

**Diagram sources**
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)

**Section sources**
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)

### Session Creation and Persistence
- startStudentSession stores { id, token } in localStorage under a fixed key.
- Dispatches a custom event to notify other components of session changes.
- clearStudentSession removes the stored session and dispatches the same event.

```mermaid
classDiagram
class StudentScope {
+getStoredSession()
+startStudentSession(student)
+clearStudentSession()
+onSessionChange(callback)
+authenticateStudent(name, token)
+fetchStudentScope()
+signOutStudent()
}
```

**Diagram sources**
- [studentScope.js:20-58](file://src/utils/studentScope.js#L20-L58)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)

**Section sources**
- [studentScope.js:20-58](file://src/utils/studentScope.js#L20-L58)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)

### Root Redirect Behavior
- The root page checks for an existing session and redirects authenticated users to /home; others go to /login.
- While redirecting, it shows a simple loading indicator.

**Section sources**
- [page.jsx (root redirect):1-21](file://app/page.jsx#L1-L21)

### User Interface Design
- Layout: Centered card with gradient background using PortalShell.css classes.
- Branding: Logo image and school title/subtitle.
- Form controls: Styled with AdminPages.css input and label classes; includes icons for accessibility and clarity.
- Accessibility:
  - Labels associated with inputs.
  - Placeholder text guides users.
  - Focus states defined for keyboard navigation.
  - Icons provide visual cues but labels remain primary.
- Loading states: Submit button disabled and text updated during authentication.
- Notifications: Toast messages for success and error feedback.

**Section sources**
- [PortalShell.css:24-111](file://src/styles/PortalShell.css#L24-L111)
- [AdminPages.css:281-318](file://src/styles/AdminPages.css#L281-L318)
- [StudentLogin.jsx:43-98](file://src/components/StudentLogin.jsx#L43-L98)

## Dependency Analysis
- StudentLogin depends on:
  - studentScope.authenticateStudent and startStudentSession for auth and session management.
  - Next.js router for navigation.
  - react-toastify for user feedback.
  - CSS modules for styling.
- studentScope depends on:
  - Supabase client for database queries.
  - localStorage for session persistence.
  - Custom events for cross-component session sync.

```mermaid
graph LR
SL["StudentLogin.jsx"] --> SS["studentScope.js"]
SL --> RT["react-router (Next navigation)"]
SL --> TF["react-toastify"]
SL --> AP["AdminPages.css"]
SL --> PS["PortalShell.css"]
SS --> SUP["Supabase Client"]
SS --> LS["localStorage"]
```

**Diagram sources**
- [StudentLogin.jsx:3-10](file://src/components/StudentLogin.jsx#L3-L10)
- [studentScope.js:10-11](file://src/utils/studentScope.js#L10-L11)
- [studentScope.js:20-58](file://src/utils/studentScope.js#L20-L58)

**Section sources**
- [StudentLogin.jsx:3-10](file://src/components/StudentLogin.jsx#L3-L10)
- [studentScope.js:10-11](file://src/utils/studentScope.js#L10-L11)

## Performance Considerations
- Minimal client-side state: Only necessary fields are tracked locally.
- Single network call per login attempt: Reduces overhead.
- Lightweight session storage: Uses JSON in localStorage for fast reads/writes.
- Avoid unnecessary re-renders: Keep logic in handlers and avoid heavy computations in render.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid credentials:
  - Symptom: Toast message indicating mismatched name/token.
  - Cause: Incorrect name or token; ensure the name matches exactly as registered and the token is correct.
  - Resolution: Recheck the result slip token and confirm the full name spelling.
- Network errors:
  - Symptom: Toast message about connection issues.
  - Cause: Database connectivity problems or server downtime.
  - Resolution: Retry after network recovery; check environment configuration for Supabase endpoint.
- Session not persisting:
  - Symptom: User must log in again on refresh.
  - Cause: localStorage blocked or cleared by browser settings.
  - Resolution: Allow localStorage; ensure no extensions are blocking storage.

**Section sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)

## Security Best Practices
Token handling:
- Treat the result access token as a secret capability; never expose it in logs or analytics.
- Store only minimal identifiers in localStorage (id and token). Avoid storing sensitive profile data in the session store.
- Validate token on each page load or critical operation using fetchStudentScope to re-check against the database.

Session management:
- Use short-lived sessions if possible; consider adding expiration checks in fetchStudentScope.
- Clear session on logout and when switching devices or browsers.

Transport security:
- Ensure all requests occur over HTTPS.
- Configure CORS and Row Level Security policies appropriately on the database side.

Input sanitization:
- Trim and normalize inputs before querying to prevent trivial bypasses.
- Limit query results to single row to reduce information leakage.

[No sources needed since this section provides general guidance]

## Customization Guide
Adding additional authentication fields:
- Extend the form state to include new fields (e.g., student ID or class).
- Update validation to require the new fields.
- Modify authenticateStudent to accept and validate additional parameters.
- Adjust the database query accordingly and update session payload if needed.

Integrating with external authentication providers:
- Replace or augment authenticateStudent to call an external provider’s API.
- Map provider response to a student scope object compatible with startStudentSession.
- Handle provider-specific errors and map them to user-friendly messages.

Styling and branding:
- Customize colors, logo, and messaging through PortalShell.css and AdminPages.css.
- Maintain accessible contrast and focus states when modifying styles.

Accessibility enhancements:
- Add aria attributes where appropriate (e.g., aria-live for dynamic messages).
- Ensure keyboard navigation works for all interactive elements.

[No sources needed since this section provides general guidance]

## Conclusion
The StudentLogin component implements a secure, token-based authentication flow tailored for students without email/password accounts. It validates inputs, verifies credentials against the database, creates a lightweight session, and navigates to the student dashboard. The UI leverages shared design tokens for consistency and accessibility. By following the customization and security recommendations, teams can extend the login experience and integrate external providers safely.

[No sources needed since this section summarizes without analyzing specific files]