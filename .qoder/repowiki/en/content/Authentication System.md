# Authentication System

<cite>
**Referenced Files in This Document**
- [StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [page.jsx (login route)](file://app/login/page.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [layout.js (student group layout)](file://app/(student)/layout.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [authUtils.js](file://src/utils/authUtils.js)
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
9. [Conclusion](#conclusion)

## Introduction
This document explains the student portal’s token-based authentication system. Students do not use email/password accounts. Instead, they sign in with their registered full name and a result access token issued by the school. The application validates these credentials against the database via Supabase, stores a lightweight session in localStorage, and uses a React context provider to manage global authentication state across protected routes.

Key goals:
- Validate student credentials without traditional accounts.
- Manage sessions securely using localStorage and cross-tab synchronization.
- Protect routes through a shell component that enforces authentication.
- Provide clear error handling, user feedback, and logout functionality.

## Project Structure
The authentication flow spans a small set of focused files:
- Login UI and route entry points.
- Session utilities for storage, validation, and events.
- A shell component that guards routes and provides global auth state.
- Supabase client configuration.
- Shared role helpers (for other portals; not used by students).

```mermaid
graph TB
subgraph "Routes"
L["app/login/page.jsx"]
SLayout["app/(student)/layout.js"]
end
subgraph "Components"
SL["src/components/StudentLogin.jsx"]
SS["src/components/StudentShell.jsx"]
end
subgraph "Utilities"
SC["src/utils/studentScope.js"]
SUP["src/supabaseClient.js"]
AU["src/utils/authUtils.js"]
end
L --> SL
SLayout --> SS
SL --> SC
SS --> SC
SC --> SUP
AU -. "staff roles only" .- SUP
```

**Diagram sources**
- [page.jsx (login route):1-6](file://app/login/page.jsx#L1-L6)
- [layout.js (student group layout):1-7](file://app/(student)/layout.js#L1-L7)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

**Section sources**
- [page.jsx (login route):1-6](file://app/login/page.jsx#L1-L6)
- [layout.js (student group layout):1-7](file://app/(student)/layout.js#L1-L7)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Core Components
- Student login form: collects full name and access token, calls the authentication utility, starts a session on success, and navigates to the dashboard.
- Session utilities: store, retrieve, and clear the session in localStorage; validate tokens against the database; emit cross-tab change events.
- Student shell: wraps all authenticated routes, resolves the current scope, enforces authentication, and exposes a global context with student data and actions.
- Supabase client: initializes the Supabase SDK with environment variables.
- Auth utils: shared staff role helpers (not part of student authentication).

**Section sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Architecture Overview
The authentication architecture is a client-side token session backed by Supabase queries. There is no server-side session or cookie-based auth for students.

```mermaid
sequenceDiagram
participant User as "User"
participant Login as "StudentLogin.jsx"
participant Scope as "studentScope.js"
participant DB as "Supabase (jmis_student)"
participant Shell as "StudentShell.jsx"
participant Router as "Next Router"
User->>Login : Enter full name + access token
Login->>Scope : authenticateStudent(name, token)
Scope->>DB : Query jmis_student by token and name
DB-->>Scope : Student row or null
alt Valid credentials
Scope-->>Login : Student object
Login->>Scope : startStudentSession(student)
Note over Login,Scope : Stores {id, token} in localStorage
Login->>Router : Navigate to /home
Router->>Shell : Render protected layout
Shell->>Scope : fetchStudentScope()
Scope->>DB : Re-validate id + token
DB-->>Scope : Student + settings
Scope-->>Shell : Scope object
Shell-->>User : Dashboard content
else Invalid credentials
Scope-->>Login : null
Login->>User : Show error toast
end
```

**Diagram sources**
- [StudentLogin.jsx:22-40](file://src/components/StudentLogin.jsx#L22-L40)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)

## Detailed Component Analysis

### Token-Based Authentication Flow
Students authenticate with:
- Full name (case-insensitive match).
- Access token (the actual secret).

The flow:
1. The login form validates inputs and calls the authentication utility.
2. The utility queries the student table by token and name.
3. On success, a lightweight session is stored in localStorage.
4. The router navigates to the protected area.
5. The shell re-validates the session and loads settings.

```mermaid
flowchart TD
Start(["Start"]) --> Validate["Validate name and token"]
Validate --> QueryDB["Query jmis_student by token and name"]
QueryDB --> Found{"Record found?"}
Found --> |No| Error["Show error and stop"]
Found --> |Yes| Store["Store {id, token} in localStorage"]
Store --> Navigate["Navigate to /home"]
Navigate --> Guard["Shell resolves scope"]
Guard --> ValidScope{"Scope valid?"}
ValidScope --> |No| Logout["Clear session and redirect to /login"]
ValidScope --> |Yes| Ready["Render protected pages"]
```

**Diagram sources**
- [StudentLogin.jsx:22-40](file://src/components/StudentLogin.jsx#L22-L40)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)

**Section sources**
- [StudentLogin.jsx:22-40](file://src/components/StudentLogin.jsx#L22-L40)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)

### Session Management Lifecycle
- Storage: The session is stored in localStorage under a dedicated key. It contains the student id and token.
- Cross-tab sync: A custom event plus the browser storage event are used so that login/logout in one tab updates others.
- Validation: On app load, the shell checks for a stored session and re-validates it against the database. If invalid, the session is cleared and the user is redirected to login.
- Logout: Clears the session and redirects to the login page.

```mermaid
stateDiagram-v2
[*] --> Checking
Checking --> SignedOut : "no session"
Checking --> Ready : "valid scope"
Checking --> Disabled : "blocked/suspended"
Checking --> Error : "network/error"
Ready --> SignedOut : "logout/clear session"
SignedOut --> Checking : "navigate to /login"
Disabled --> SignedOut : "sign out"
Error --> Checking : "retry"
```

**Diagram sources**
- [StudentShell.jsx:48-102](file://src/components/StudentShell.jsx#L48-L102)
- [studentScope.js:20-58](file://src/utils/studentScope.js#L20-L58)

**Section sources**
- [studentScope.js:20-58](file://src/utils/studentScope.js#L20-L58)
- [StudentShell.jsx:48-102](file://src/components/StudentShell.jsx#L48-L102)

### Protected Route Access and Context Provider
- All authenticated routes are wrapped by the student group layout, which renders the shell.
- The shell performs an initial check: if there is no session, it redirects to login.
- It then resolves the scope by validating the stored session against the database and loading optional settings.
- The shell exposes a React context (StudentContext) with student data, settings, sign-out, and reload functions.
- Pages consume this context to render personalized content.

```mermaid
classDiagram
class StudentShell {
+state phase
+scope
+resolve()
+signOut()
}
class StudentContext {
+student
+settings
+session
+term
+checkResultDate
+resultLock
+signOut()
+reload()
}
class StudentScope {
+getStoredSession()
+startStudentSession(student)
+clearStudentSession()
+onSessionChange(callback)
+authenticateStudent(name, token)
+fetchStudentScope()
}
StudentShell --> StudentContext : "provides"
StudentShell --> StudentScope : "uses"
```

**Diagram sources**
- [StudentShell.jsx:29-136](file://src/components/StudentShell.jsx#L29-L136)
- [studentScope.js:20-110](file://src/utils/studentScope.js#L20-L110)

**Section sources**
- [layout.js (student group layout):1-7](file://app/(student)/layout.js#L1-L7)
- [StudentShell.jsx:29-136](file://src/components/StudentShell.jsx#L29-L136)
- [studentScope.js:20-110](file://src/utils/studentScope.js#L20-L110)

### Relationship with Supabase and Role Helpers
- Supabase client: initialized with environment variables for URL and anon key.
- Student authentication: queries the student table directly to validate credentials and resolve scope.
- Role helpers: provided for staff/admin flows and are not used by the student authentication path.

```mermaid
graph LR
SUP["supabaseClient.js"] --> SCOPE["studentScope.js"]
SCOPE --> SHELL["StudentShell.jsx"]
SCOPE --> LOGIN["StudentLogin.jsx"]
AUTH["authUtils.js"] -. "staff roles" .- SUP
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Dependency Analysis
- StudentLogin depends on studentScope for authentication and session start.
- StudentShell depends on studentScope for session resolution and cross-tab events.
- Both components depend on Next navigation APIs for routing.
- studentScope depends on supabaseClient for database operations.
- authUtils is independent of the student flow and serves staff/admin features.

```mermaid
graph TB
SL["StudentLogin.jsx"] --> SSC["studentScope.js"]
SS["StudentShell.jsx"] --> SSC
SSC --> SUPC["supabaseClient.js"]
AU["authUtils.js"] -. "unused by students" .- SUPC
```

**Diagram sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

**Section sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Performance Considerations
- Minimal client-side state: Only id and token are persisted, reducing payload size.
- Server-side validation on every load: Ensures stale or revoked tokens are rejected promptly.
- Event-driven cross-tab sync: Avoids polling; relies on storage events for efficient updates.
- Best-effort dashboard data: Non-critical data fetching is isolated to avoid blocking authentication.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid credentials: Ensure the full name matches the registered name exactly and the token is correct. The system shows a user-friendly error when matching fails.
- Session lost after refresh: The shell re-validates the session on load; if invalid, it clears the session and redirects to login.
- Cross-tab inconsistencies: Logging out in one tab should invalidate the session in others due to storage events. Verify that storage is enabled and not blocked by privacy settings.
- Network errors: The shell displays an error state with a retry option. Check connectivity and Supabase availability.
- Blocked or suspended students: The shell detects disabled statuses and shows a locked screen with a sign-out option.

Operational tips:
- Use the profile page to view and copy the access token if needed.
- Clear browser storage if sessions become corrupted.
- Inspect console logs for detailed error messages during development.

**Section sources**
- [StudentLogin.jsx:22-40](file://src/components/StudentLogin.jsx#L22-L40)
- [StudentShell.jsx:55-136](file://src/components/StudentShell.jsx#L55-L136)
- [studentScope.js:64-110](file://src/utils/studentScope.js#L64-L110)

## Conclusion
The student portal implements a secure, token-based authentication model that avoids traditional email/password accounts. It validates credentials against the database, persists a minimal session in localStorage, synchronizes sessions across tabs, and protects routes through a shell component that provides global authentication state via React context. The design emphasizes simplicity, security, and resilience, with clear error handling and user feedback throughout the flow.

[No sources needed since this section summarizes without analyzing specific files]