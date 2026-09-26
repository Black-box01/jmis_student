# Authentication System

<cite>
**Referenced Files in This Document**
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [layout.js](file://app/(student)/layout.js)
- [page.jsx (login)](file://app/login/page.jsx)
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
This document explains the token-based authentication system used by the JMI School Student Portal. Instead of email/password accounts, students sign in using their full registered name and a result access token issued by the school. The portal validates this token against the Supabase database, creates a lightweight client session stored in localStorage, and protects all student routes through a shell component that enforces access control and manages the session lifecycle.

## Project Structure
The authentication flow spans a few key files:
- Login page renders the student login form and initiates authentication.
- A utility module handles token validation, session storage, and cross-tab synchronization.
- A layout wraps all authenticated routes with a shell that guards access and provides context to child pages.
- Pages consume the authenticated context to render protected content.

```mermaid
graph TB
A["app/login/page.jsx"] --> B["src/components/StudentLogin.jsx"]
B --> C["src/utils/studentScope.js"]
C --> D["src/supabaseClient.js"]
E["app/(student)/layout.js"] --> F["src/components/StudentShell.jsx"]
F --> C
F --> G["src/pages_components/StudentHome.jsx"]
```

**Diagram sources**
- [page.jsx (login):1-6](file://app/login/page.jsx#L1-L6)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

**Section sources**
- [page.jsx (login):1-6](file://app/login/page.jsx#L1-L6)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)

## Core Components
- StudentLogin: Collects the student’s full name and access token, validates them, starts a session, and navigates to the dashboard.
- studentScope: Provides functions to authenticate via token, start/clear sessions, listen for session changes across tabs, and resolve the current scope from the database.
- StudentShell: Guards all student routes, validates the stored session on mount, sets up cross-tab listeners, exposes an authenticated context, and handles disabled/blocked states.
- Supabase client: Centralized configuration for database access used during authentication and scope resolution.

**Section sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Architecture Overview
The portal uses a token-centric model:
- Students do not have traditional accounts; they use a result access token.
- On successful validation, a lightweight session is persisted in localStorage containing the student id and token.
- On every load of the student shell, the token is re-validated against the database to ensure it is still valid and the account is active.
- All student routes are wrapped by a layout that renders the shell, ensuring consistent protection and shared state.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "StudentLogin"
participant S as "studentScope"
participant DB as "Supabase"
participant LS as "localStorage"
participant R as "Router"
participant SH as "StudentShell"
U->>L : Enter name + token
L->>S : authenticateStudent(name, token)
S->>DB : Query jmis_student by token + name
DB-->>S : Student row or null
alt Valid
S-->>L : Student object
L->>S : startStudentSession(student)
S->>LS : Store {id, token}
L->>R : Navigate to /home
R->>SH : Render shell
SH->>S : fetchStudentScope()
S->>DB : Validate id + token
DB-->>S : Scope data
S-->>SH : Scope (student, settings)
SH-->>U : Protected UI
else Invalid
S-->>L : null/error
L-->>U : Show error message
end
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-45](file://src/utils/studentScope.js#L30-L45)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)

## Detailed Component Analysis

### Token Validation and Session Creation
- The login form collects the student’s full name and access token.
- It calls the authentication function which queries the student table for a matching token and case-insensitive name.
- On success, a session is started by storing the student id and token in localStorage and dispatching a custom event to notify other tabs.
- The router then navigates to the home route where the shell will validate the session again.

```mermaid
flowchart TD
Start(["Submit Login"]) --> Validate["Validate inputs"]
Validate --> Auth["authenticateStudent(name, token)"]
Auth --> Found{"Match found?"}
Found -- No --> Error["Show error"]
Found -- Yes --> Store["startStudentSession({id, token})"]
Store --> Navigate["Navigate to /home"]
Navigate --> End(["Render Shell"])
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-45](file://src/utils/studentScope.js#L30-L45)

**Section sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-45](file://src/utils/studentScope.js#L30-L45)

### Route Protection and Access Control (StudentShell)
- The student group layout wraps all authenticated routes with StudentShell.
- On mount, the shell checks for a stored session; if missing, it redirects to login.
- It resolves the full scope by validating the stored token against the database. If invalid, it clears the session and redirects to login.
- It also checks the student’s portal status; if blocked or suspended, it shows a disabled state instead of granting access.
- It subscribes to session change events to react to logouts from other tabs or explicit sign-out actions.

```mermaid
sequenceDiagram
participant R as "Router"
participant SH as "StudentShell"
participant S as "studentScope"
participant DB as "Supabase"
participant LS as "localStorage"
R->>SH : Mount shell
SH->>S : getStoredSession()
alt No session
SH->>R : Redirect to /login
else Session exists
SH->>S : fetchStudentScope()
S->>DB : Validate id + token
DB-->>S : Scope or null
alt Valid
S-->>SH : Scope
SH->>SH : Check portal_status
alt Blocked/Suspended
SH-->>R : Show disabled view
else Active
SH-->>R : Render protected UI
end
else Invalid
SH->>S : clearStudentSession()
SH->>R : Redirect to /login
end
end
```

**Diagram sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:55-96](file://src/components/StudentShell.jsx#L55-L96)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)

**Section sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:55-96](file://src/components/StudentShell.jsx#L55-L96)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)

### Session Lifecycle and Cross-Tab Synchronization
- Session storage:
  - Created on successful login by storing the student id and token in localStorage.
  - Cleared on sign out or when the token becomes invalid.
- Cross-tab sync:
  - A custom event is dispatched whenever the session changes.
  - The shell listens to both the custom event and the browser storage event to detect changes made in other tabs.
  - When a logout occurs in another tab, the current tab updates its state and redirects to login.

```mermaid
stateDiagram-v2
[*] --> Checking
Checking --> Ready : "Valid session"
Checking --> SignedOut : "No session"
Checking --> Disabled : "Blocked/Suspended"
Checking --> Error : "Network/DB error"
Ready --> SignedOut : "Sign out / invalid token"
Ready --> Disabled : "Status changed to blocked/suspended"
Ready --> Error : "Network/DB error"
Disabled --> SignedOut : "Sign out"
Error --> Checking : "Retry"
SignedOut --> Checking : "Redirect to login"
```

**Diagram sources**
- [studentScope.js:20-58](file://src/utils/studentScope.js#L20-L58)
- [StudentShell.jsx:55-96](file://src/components/StudentShell.jsx#L55-L96)

**Section sources**
- [studentScope.js:20-58](file://src/utils/studentScope.js#L20-L58)
- [StudentShell.jsx:55-96](file://src/components/StudentShell.jsx#L55-L96)

### Authentication State Management with React Context
- The shell creates a React context that carries the authenticated student scope and helper methods such as sign out and reload.
- Child pages consume this context to access the student profile, term/session metadata, and to trigger refreshes after mutations.
- Example usage can be seen in the dashboard page, which reads the student and displays personalized information.

```mermaid
classDiagram
class StudentShell {
+state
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
class StudentHome {
+useContext(StudentContext)
}
StudentShell --> StudentContext : "provides"
StudentHome --> StudentContext : "consumes"
```

**Diagram sources**
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [StudentShell.jsx:136-190](file://src/components/StudentShell.jsx#L136-L190)
- [StudentHome.jsx:23-25](file://src/pages_components/StudentHome.jsx#L23-L25)

**Section sources**
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [StudentShell.jsx:136-190](file://src/components/StudentShell.jsx#L136-L190)
- [StudentHome.jsx:23-25](file://src/pages_components/StudentHome.jsx#L23-L25)

### Protected Routes Implementation
- All routes under the student group are automatically protected because they are rendered inside the student layout, which mounts the shell.
- The shell performs the guard logic before rendering any child page, ensuring that only authenticated and active students can access these routes.
- If the session is invalid or the student is disabled, the shell prevents access and either redirects to login or shows a disabled state.

**Section sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:55-96](file://src/components/StudentShell.jsx#L55-L96)

## Dependency Analysis
The authentication system has clear dependencies:
- StudentLogin depends on studentScope for authentication and session management.
- StudentShell depends on studentScope for session validation and cross-tab synchronization.
- Both rely on the Supabase client for database queries.
- The student group layout composes the shell around all protected routes.

```mermaid
graph LR
SL["StudentLogin.jsx"] --> SS["studentScope.js"]
SH["StudentShell.jsx"] --> SS
SS --> SC["supabaseClient.js"]
LG["(student)/layout.js"] --> SH
```

**Diagram sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)

**Section sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)

## Performance Considerations
- Minimal client-side state: Only the student id and token are stored locally, reducing payload size and complexity.
- Re-validation on load: Each shell mount validates the token against the database to prevent stale sessions.
- Cross-tab efficiency: Uses a lightweight custom event plus the native storage event to synchronize sessions without polling.
- Best-effort optional data: Settings retrieval is wrapped in try/catch so non-critical failures do not block authentication.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and handling strategies:
- Invalid token or mismatched name:
  - The login flow returns an error and prompts the user to verify credentials.
  - The shell detects an invalid stored token during scope resolution, clears the session, and redirects to login.
- Network or database errors:
  - Errors thrown during authentication or scope resolution are caught and surfaced to the user with a retry option in the shell.
- Account disabled or suspended:
  - The shell checks the student’s portal status and shows a disabled view with a sign-out option.
- Cross-tab logout:
  - Listening to storage events ensures that if one tab signs out, other tabs update immediately and redirect to login.

**Section sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [StudentShell.jsx:55-96](file://src/components/StudentShell.jsx#L55-L96)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)

## Conclusion
The JMI School Student Portal implements a secure, token-based authentication model that avoids traditional email/password accounts. By validating tokens against the database, maintaining a lightweight local session, and protecting routes through a central shell, the system ensures that only authorized students can access sensitive features. Cross-tab synchronization and robust error handling improve reliability and user experience.

[No sources needed since this section summarizes without analyzing specific files]