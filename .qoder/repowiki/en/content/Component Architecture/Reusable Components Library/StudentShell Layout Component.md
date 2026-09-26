# StudentShell Layout Component

<cite>
**Referenced Files in This Document**
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [layout.js](file://app/(student)/layout.js)
- [studentScope.js](file://src/utils/studentScope.js)
- [StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [page.jsx](file://app/login/page.jsx)
- [PortalShell.css](file://src/styles/PortalShell.css)
- [home page.jsx](file://app/(student)/home/page.jsx)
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
The StudentShell layout component is the main application shell for the student portal. It provides:
- Authentication and session validation
- A responsive sidebar navigation with collapsible menu and active route highlighting
- Global state via a StudentContext provider (student profile, settings, sign-out, reload)
- Robust error handling and user feedback through toast notifications
- Cross-tab synchronization of login/logout state

It wraps all authenticated routes under the Next.js grouped layout so that every student-facing page renders inside this consistent shell.

## Project Structure
At a high level:
- The Next.js group layout at app/(student)/layout.js wraps all student routes with StudentShell.
- StudentShell orchestrates authentication, UI chrome, and global context.
- studentScope.js manages the client-side session and validates it against the database.
- StudentLogin handles sign-in using full name and result token.
- PortalShell.css styles the shell, sidebar, topbar, and boot screens.

```mermaid
graph TB
subgraph "Next.js App Router"
GroupLayout["app/(student)/layout.js"]
HomeRoute["app/(student)/home/page.jsx"]
LoginPage["app/login/page.jsx"]
end
subgraph "Components"
Shell["src/components/StudentShell.jsx"]
LoginComp["src/components/StudentLogin.jsx"]
end
subgraph "Utilities"
Scope["src/utils/studentScope.js"]
end
subgraph "Styles"
CSS["src/styles/PortalShell.css"]
end
GroupLayout --> Shell
Shell --> Scope
LoginPage --> LoginComp
LoginComp --> Scope
Shell --> CSS
HomeRoute --> Shell
```

**Diagram sources**
- [layout.js:1-7](file://app/(student)/layout.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [home page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)

**Section sources**
- [layout.js:1-7](file://app/(student)/layout.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [home page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)

## Core Components
- StudentShell: Main layout component providing auth guard, sidebar navigation, topbar, and StudentContext provider.
- StudentContext: React context exposing signed-in student data, signOut, and reload functions to child components.
- studentScope utilities: Session storage, cross-tab listeners, authentication, and scope resolution.
- StudentLogin: Sign-in form validating full name and result token, then creating a client session.
- Group layout: Wraps all student routes with StudentShell.

Key responsibilities:
- Resolve and validate the current session on mount and when navigating.
- Handle different authentication states via an internal state machine.
- Render a responsive sidebar with icons and active route highlighting.
- Provide global student context for pages to consume.

**Section sources**
- [StudentShell.jsx:29-53](file://src/components/StudentShell.jsx#L29-L53)
- [studentScope.js:18-58](file://src/utils/studentScope.js#L18-L58)
- [StudentLogin.jsx:12-41](file://src/components/StudentLogin.jsx#L12-L41)
- [layout.js:1-7](file://app/(student)/layout.js#L1-L7)

## Architecture Overview
The student portal uses a layered architecture:
- Routing layer: Next.js App Router groups authenticated routes under (student).
- Shell layer: StudentShell enforces authentication, renders chrome, and exposes context.
- Utility layer: studentScope.js encapsulates session management and DB validation.
- Presentation layer: Pages render within the shell and consume StudentContext.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Next as "Next.js Router"
participant Group as "Group Layout"
participant Shell as "StudentShell"
participant Scope as "studentScope.js"
participant DB as "Supabase"
Browser->>Next : Navigate to /home
Next->>Group : Mount (student) layout
Group->>Shell : Render <StudentShell>
Shell->>Scope : getStoredSession()
alt No stored session
Shell-->>Next : Redirect to /login
else Stored session exists
Shell->>Scope : fetchStudentScope()
Scope->>DB : Validate token + student row
DB-->>Scope : Student + Settings or null
alt Invalid or missing student
Shell-->>Next : Clear session and redirect to /login
else Valid student
Shell->>Shell : Set phase = "ready"
Shell-->>Pages : Provide StudentContext
end
end
```

**Diagram sources**
- [StudentShell.jsx:55-96](file://src/components/StudentShell.jsx#L55-L96)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)
- [layout.js:1-7](file://app/(student)/layout.js#L1-L7)

## Detailed Component Analysis

### StudentShell Component
StudentShell implements:
- An internal state machine with phases: checking, ready, disabled, signedout, error.
- Session validation on mount and on tab/storage events.
- Sidebar navigation with icon integration and active route detection.
- Topbar showing student name, class, session, term, and optional school website link.
- Context provider exposing { student, settings, session, term, checkResultDate, resultLock, signOut, reload }.

State machine behavior:
- checking: Initial load; shows boot screen while resolving session.
- signedout: No valid session; redirects to /login.
- disabled: Student record has blocked/suspended status; shows locked message.
- error: Network or DB error while loading scope; offers retry.
- ready: Authenticated; renders shell and children.

Responsive sidebar:
- Collapsible via a toggle button; collapses to icon-only width.
- Active route highlighting based on pathname match.
- Icons from react-icons integrated per navigation item.

Navigation configuration:
- NAV array defines href, label, and icon for each menu item.
- Easy to customize by editing the array.

Error handling:
- Toast notifications for invalid sessions, network errors, and sign-out flows.
- Retry button in error phase to re-run resolve.

Customization points:
- Branding image and text in the sidebar header.
- Optional external school website link controlled by NEXT_PUBLIC_WEBSITE_URL.
- Navigation items can be extended or reordered.

```mermaid
flowchart TD
Start(["Mount StudentShell"]) --> CheckSession["Check stored session"]
CheckSession --> |No session| SignedOut["Set phase=signedout<br/>Redirect to /login"]
CheckSession --> |Has session| FetchScope["fetchStudentScope()"]
FetchScope --> ScopeValid{"Scope resolved?"}
ScopeValid --> |No| ClearAndSignOut["Clear session<br/>Show toast<br/>phase=signedout<br/>Redirect to /login"]
ScopeValid --> |Yes| StatusCheck{"portal_status blocked/suspended?"}
StatusCheck --> |Yes| Disabled["Set phase=disabled<br/>Render locked screen"]
StatusCheck --> |No| Ready["Set phase=ready<br/>Render shell + context"]
FetchScope --> |Error| ErrorPhase["Set phase=error<br/>Show toast + retry"]
```

**Diagram sources**
- [StudentShell.jsx:55-134](file://src/components/StudentShell.jsx#L55-L134)

**Section sources**
- [StudentShell.jsx:48-134](file://src/components/StudentShell.jsx#L48-L134)
- [StudentShell.jsx:138-191](file://src/components/StudentShell.jsx#L138-L191)

### StudentContext Provider
StudentContext exposes:
- student: Profile data including name, class, sex, portal_status, etc.
- settings: Global settings fetched from jmis_settings.
- session, term: Current academic session and term.
- checkResultDate, resultLock: Result-check availability gates.
- signOut: Clears session and navigates to /login.
- reload: Re-validates scope and refreshes UI.

Usage pattern:
- Child components call useStudent() to access context.
- They can trigger signOut or reload as needed.

```mermaid
classDiagram
class StudentShell {
+state
+scope
+collapsed
+resolve()
+signOut()
+render()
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
StudentShell --> StudentContext : "Provider value"
```

**Diagram sources**
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [StudentShell.jsx:136-139](file://src/components/StudentShell.jsx#L136-L139)

**Section sources**
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [StudentShell.jsx:136-139](file://src/components/StudentShell.jsx#L136-L139)

### Responsive Sidebar Navigation
Features:
- Collapsible sidebar toggled by a button; CSS switches between expanded and collapsed widths.
- Active route highlighting computed from pathname.
- Icon integration per nav item using react-icons.
- Footer actions: collapse toggle and sign out.

Styling:
- Sidebar gradient background, sticky positioning, and smooth width transitions.
- Active item highlighted with a green accent.
- On small screens, sidebar auto-collapses and hides labels.

```mermaid
flowchart TD
NavArray["NAV array"] --> RenderNav["Map to Link items"]
RenderNav --> ActiveCheck["pathname === href or startsWith(href + '/')"]
ActiveCheck --> ApplyClass["Apply 'active' class if true"]
ApplyClass --> IconLabel["Render icon + label (hidden when collapsed)"]
CollapseToggle["Collapse toggle"] --> ToggleState["Update collapsed state"]
ToggleState --> ApplyWidth["CSS applies collapsed width"]
```

**Diagram sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [StudentShell.jsx:152-169](file://src/components/StudentShell.jsx#L152-L169)
- [PortalShell.css:121-184](file://src/styles/PortalShell.css#L121-L184)
- [PortalShell.css:227-233](file://src/styles/PortalShell.css#L227-L233)

**Section sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [StudentShell.jsx:152-169](file://src/components/StudentShell.jsx#L152-L169)
- [PortalShell.css:121-184](file://src/styles/PortalShell.css#L121-L184)
- [PortalShell.css:227-233](file://src/styles/PortalShell.css#L227-L233)

### Authentication Flow and Route Protection
Authentication model:
- Students sign in with their registered full name and a result token.
- Successful authentication stores a lightweight client session (id + token) in localStorage.
- On every shell mount, the shell validates the session against the database.
- If invalid or missing, the shell clears the session and redirects to /login.
- Cross-tab synchronization ensures logout in one tab affects others.

Route protection:
- All student routes are wrapped by the group layout which renders StudentShell.
- StudentShell performs the auth check before rendering protected content.

```mermaid
sequenceDiagram
participant User as "User"
participant Login as "StudentLogin"
participant Scope as "studentScope.js"
participant Shell as "StudentShell"
participant Router as "Next Router"
User->>Login : Enter name + token
Login->>Scope : authenticateStudent(name, token)
Scope-->>Login : Student object or null
alt Success
Login->>Scope : startStudentSession(student)
Login->>Router : Replace to /home
Router->>Shell : Mount StudentShell
Shell->>Scope : fetchStudentScope()
Scope-->>Shell : Valid scope
Shell-->>Router : Render protected pages
else Failure
Login-->>User : Show error toast
end
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)

**Section sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [layout.js:1-7](file://app/(student)/layout.js#L1-L7)

### Session Validation, Token Refresh, and Cross-Tab Synchronization
- Client session: Stores id and token in localStorage.
- Validation: fetchStudentScope queries the database to ensure the token still matches the student record.
- Token refresh: Not implemented as a separate refresh flow; instead, the shell re-validates on mount and on session change.
- Cross-tab sync: onSessionChange listens to a custom event and the browser storage event to detect changes across tabs.

```mermaid
flowchart TD
Login["startStudentSession()"] --> LocalStorage["localStorage.setItem(SESSION_KEY)"]
LocalStorage --> DispatchEvent["window.dispatchEvent(SESSION_EVENT)"]
DispatchEvent --> StorageListener["onSessionChange listener"]
StorageListener --> ReloadScope["Shell calls fetchStudentScope()"]
ReloadScope --> DBValidate["Supabase validates token + student"]
DBValidate --> UpdateUI["Update phase and scope"]
```

**Diagram sources**
- [studentScope.js:30-58](file://src/utils/studentScope.js#L30-L58)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)
- [StudentShell.jsx:86-96](file://src/components/StudentShell.jsx#L86-L96)

**Section sources**
- [studentScope.js:30-58](file://src/utils/studentScope.js#L30-L58)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)
- [StudentShell.jsx:86-96](file://src/components/StudentShell.jsx#L86-L96)

### Error Handling Strategies
- Toast notifications for:
  - Invalid or expired sessions.
  - Network or DB errors during scope resolution.
  - Login failures and general errors.
- Boot screens:
  - Checking: Shows spinner while resolving.
  - Error: Offers retry to re-run resolve.
  - Disabled: Lock icon and message for blocked/suspended students.
- Sign-out:
  - Clears session and redirects to /login.

**Section sources**
- [StudentShell.jsx:55-134](file://src/components/StudentShell.jsx#L55-L134)
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)

### Customization Options
- Branding:
  - Sidebar logo and text can be updated in the shell’s brand section.
- Navigation:
  - Add, remove, or reorder items by editing the NAV array.
  - Each item includes href, label, and icon.
- External links:
  - Optional school website link controlled by NEXT_PUBLIC_WEBSITE_URL.
- Styling:
  - Colors, spacing, and responsive behavior are defined in PortalShell.css.
  - Dark mode parity is supported via html[data-theme="dark"].

**Section sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [StudentShell.jsx:142-169](file://src/components/StudentShell.jsx#L142-L169)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)

## Dependency Analysis
High-level dependencies:
- StudentShell depends on:
  - Next navigation hooks (useRouter, usePathname).
  - studentScope utilities for session and scope.
  - react-icons for navigation icons.
  - react-toastify for user feedback.
  - PortalShell.css for styling.
- Group layout depends on StudentShell to wrap student routes.
- StudentLogin depends on studentScope for authentication and session creation.

```mermaid
graph LR
Shell["StudentShell.jsx"] --> Scope["studentScope.js"]
Shell --> CSS["PortalShell.css"]
Shell --> Icons["react-icons"]
Shell --> Toast["react-toastify"]
Group["layout.js"] --> Shell
Login["StudentLogin.jsx"] --> Scope
```

**Diagram sources**
- [StudentShell.jsx:1-27](file://src/components/StudentShell.jsx#L1-L27)
- [layout.js:1-7](file://app/(student)/layout.js#L1-L7)
- [StudentLogin.jsx:1-10](file://src/components/StudentLogin.jsx#L1-L10)

**Section sources**
- [StudentShell.jsx:1-27](file://src/components/StudentShell.jsx#L1-L27)
- [layout.js:1-7](file://app/(student)/layout.js#L1-L7)
- [StudentLogin.jsx:1-10](file://src/components/StudentLogin.jsx#L1-L10)

## Performance Considerations
- Minimal client-side state: Only essential UI state (phase, scope, collapsed) is held locally.
- Debouncing or caching: Not implemented; consider caching scope results if frequent reloads occur.
- Network calls: Scope resolution triggers DB queries; ensure efficient queries and minimal retries.
- Rendering: Sidebar collapse is CSS-driven for performance; avoid heavy DOM manipulation.
- Toast usage: Keep messages concise to reduce UI overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Redirect loop to /login:
  - Ensure a valid session exists and fetchStudentScope returns a non-null scope.
  - Verify database records and tokens are correct.
- “Portal disabled” screen:
  - Indicates student portal_status is blocked or suspended. Contact admin to update status.
- Network errors:
  - Use the retry button in the error phase to re-run resolve.
  - Check connectivity and Supabase service health.
- Cross-tab logout not reflected:
  - Confirm onSessionChange listeners are attached and storage events are firing.
- Sidebar not collapsing:
  - Verify CSS classes and media queries in PortalShell.css.

**Section sources**
- [StudentShell.jsx:55-134](file://src/components/StudentShell.jsx#L55-L134)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)
- [PortalShell.css:227-233](file://src/styles/PortalShell.css#L227-L233)

## Conclusion
StudentShell serves as the central orchestration point for the student portal, combining authentication, navigation, and global state into a cohesive shell. Its state machine ensures robust handling of various authentication scenarios, while its responsive sidebar and context provider deliver a consistent user experience. With clear customization points and comprehensive error handling, it provides a solid foundation for building scalable student-facing features.

[No sources needed since this section summarizes without analyzing specific files]