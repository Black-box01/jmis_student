# Component Hierarchy

<cite>
**Referenced Files in This Document**
- [app/layout.jsx](file://app/layout.jsx)
- [app/(student)/layout.js](file://app/(student)/layout.js)
- [app/page.jsx](file://app/page.jsx)
- [app/login/page.jsx](file://app/login/page.jsx)
- [src/components/StudentShell.jsx](file://src/components/StudentShell.jsx)
- [src/components/StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [src/components/Chat.jsx](file://src/components/Chat.jsx)
- [src/pages_components/StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [src/pages_components/StudentProfile.jsx](file://src/pages_components/StudentProfile.jsx)
- [app/(student)/home/page.jsx](file://app/(student)/home/page.jsx)
- [app/(student)/profile/page.jsx](file://app/(student)/profile/page.jsx)
- [src/utils/studentScope.js](file://src/utils/studentScope.js)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [src/styles/PortalShell.css](file://src/styles/PortalShell.css)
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
This document explains the React component hierarchy and architectural patterns used in the JMI School Student Portal built with Next.js App Router. It focuses on how StudentShell provides the authenticated layout, navigation, context providers, and route guards; how page components are separated from reusable UI components; how state is managed via Context and local component state; and how the App Router organizes public versus authenticated routes using route groups. It also covers responsive design strategies and data flow between parent and child components.

## Project Structure
The application uses Next.js App Router with a clear separation:
- Public routes live under app/login and app/resultcard.
- Authenticated student routes live under app/(student), which wraps all pages with a shared layout that renders StudentShell.
- Page components for each feature reside in src/pages_components and are mounted by thin route files under app/(student).
- Reusable UI components (e.g., Chat, StudentLogin, StudentShell) live in src/components.
- Shared utilities and client configuration (Supabase, session management) live in src/utils and src/supabaseClient.js.
- Styling is centralized in src/styles, including the portal shell styles that drive responsive behavior.

```mermaid
graph TB
Root["Root Layout<br/>app/layout.jsx"] --> ShellGroup["Student Group Layout<br/>app/(student)/layout.js"]
Root --> LoginRoute["Login Route<br/>app/login/page.jsx"]
Root --> HomeRoute["Root Redirect<br/>app/page.jsx"]
ShellGroup --> StudentShell["StudentShell<br/>src/components/StudentShell.jsx"]
StudentShell --> Pages["Page Components<br/>src/pages_components/*"]
Pages --> Data["Supabase Client<br/>src/supabaseClient.js"]
StudentShell --> Session["Session Utils<br/>src/utils/studentScope.js"]
```

**Diagram sources**
- [app/layout.jsx:12-18](file://app/layout.jsx#L12-L18)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [app/page.jsx:1-22](file://app/page.jsx#L1-L22)
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [src/components/StudentShell.jsx:48-192](file://src/components/StudentShell.jsx#L48-L192)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [app/layout.jsx:12-18](file://app/layout.jsx#L12-L18)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [app/page.jsx:1-22](file://app/page.jsx#L1-L22)
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)

## Core Components
- StudentShell: The main authenticated layout component. It performs authentication checks, manages session state, exposes a React Context with student scope and actions, renders a sidebar navigation, top bar, and content area, and handles error/disabled states.
- StudentLogin: A client component handling sign-in with full name and access token, validating inputs, calling authentication utilities, starting a session, and navigating to the dashboard.
- Chat: A reusable messaging component encapsulating conversation list, thread view, message sending, attachments, editing, deletion, and contact picker. It is injected into pages via props to adapt to different roles.
- Page Components (examples):
  - StudentHome: Dashboard showing announcements, upcoming assignments, attendance snapshot, and quick links. Consumes StudentContext for student identity and settings.
  - StudentProfile: Editable profile form for non-academic fields, immutable account details display, copy-to-clipboard for token, and audit logging.

Key responsibilities:
- Authentication and routing guard: StudentShell validates stored sessions and redirects to login when needed.
- Context-based sharing: StudentContext provides student data, session/term info, reload function, and sign-out action across nested pages.
- Separation of concerns: Thin route files mount feature-specific page components; reusable UI logic lives in components.

**Section sources**
- [src/components/StudentShell.jsx:29-192](file://src/components/StudentShell.jsx#L29-L192)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/components/Chat.jsx:15-328](file://src/components/Chat.jsx#L15-L328)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/pages_components/StudentProfile.jsx:1-156](file://src/pages_components/StudentProfile.jsx#L1-L156)

## Architecture Overview
The App Router organizes routes into groups:
- Public group: app/login and app/resultcard are not wrapped by StudentShell.
- Authenticated group: app/(student) wraps all student features with StudentShell, ensuring consistent chrome and guards.

Data flow highlights:
- On first load, the root page redirects based on session presence.
- StudentShell resolves the current student scope, sets up session change listeners, and renders either loading/error/disabled screens or the full shell with context.
- Page components consume StudentContext to read student identity and settings, and perform data fetching directly via Supabase.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Root as "Root Page<br/>app/page.jsx"
participant Shell as "StudentShell<br/>src/components/StudentShell.jsx"
participant Scope as "Session Utils<br/>src/utils/studentScope.js"
participant DB as "Supabase<br/>src/supabaseClient.js"
participant Page as "Page Component<br/>src/pages_components/*"
Browser->>Root : Navigate to "/"
Root->>Root : Check stored session
alt Has session
Root->>Browser : Redirect to "/home"
else No session
Root->>Browser : Redirect to "/login"
end
Browser->>Shell : Render /home inside (student) layout
Shell->>Scope : getStoredSession()
alt Missing session
Shell->>Browser : Replace("/login")
else Present
Shell->>DB : fetchStudentScope()
DB-->>Shell : { student, settings }
Shell->>Shell : Set phase "ready", provide context
Shell->>Page : Render page with context
Page->>DB : Fetch page data (announcements, assignments, etc.)
DB-->>Page : Data
Page-->>Browser : UI updates
end
```

**Diagram sources**
- [app/page.jsx:1-22](file://app/page.jsx#L1-L22)
- [src/components/StudentShell.jsx:48-192](file://src/components/StudentShell.jsx#L48-L192)
- [src/utils/studentScope.js:20-115](file://src/utils/studentScope.js#L20-L115)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/pages_components/StudentHome.jsx:23-57](file://src/pages_components/StudentHome.jsx#L23-L57)

## Detailed Component Analysis

### StudentShell: Main Layout, Navigation, Context Provider, and Route Guard
- Responsibilities:
  - Validates session and resolves student scope.
  - Provides StudentContext with student data, session/term, reload, and signOut.
  - Renders sidebar navigation with active state detection based on pathname.
  - Handles error, disabled, and signed-out states with user-friendly messages and retry/sign-out actions.
  - Exposes collapse toggle for sidebar and topbar with student identity and term/session info.
- State management:
  - Local state controls rendering phases and sidebar collapse.
  - Context avoids prop drilling for student scope and actions.
- Navigation:
  - Uses Next.js Link and usePathname for active highlighting.
- Guards:
  - Redirects to /login if no session or invalid session.
  - Blocks access if portal_status indicates blocked/suspended.

```mermaid
flowchart TD
Start(["Render StudentShell"]) --> CheckSession["Check stored session"]
CheckSession --> |Missing| RedirectLogin["Replace('/login')"]
CheckSession --> |Present| ResolveScope["fetchStudentScope()"]
ResolveScope --> ScopeOK{"Scope valid?"}
ScopeOK --> |No| ClearSession["clearStudentSession()"] --> ShowSignedOut["Show signed-out screen"]
ScopeOK --> |Yes| StatusCheck{"portal_status blocked/suspended?"}
StatusCheck --> |Yes| ShowDisabled["Show disabled screen"]
StatusCheck --> |No| ProvideCtx["Provide StudentContext"]
ProvideCtx --> RenderShell["Render sidebar + topbar + content"]
RenderShell --> End(["Pages render inside"])
```

**Diagram sources**
- [src/components/StudentShell.jsx:48-192](file://src/components/StudentShell.jsx#L48-L192)
- [src/utils/studentScope.js:20-115](file://src/utils/studentScope.js#L20-L115)

**Section sources**
- [src/components/StudentShell.jsx:29-192](file://src/components/StudentShell.jsx#L29-L192)
- [src/utils/studentScope.js:20-115](file://src/utils/studentScope.js#L20-L115)

### StudentLogin: Authentication Flow
- Inputs: Full name and access token.
- Validation: Ensures required fields before submission.
- Authentication: Calls authenticateStudent to verify credentials against the database.
- Session: Starts a client session via startStudentSession and navigates to /home.
- Error handling: Displays toast notifications for failures and connection issues.

```mermaid
sequenceDiagram
participant User as "User"
participant Login as "StudentLogin<br/>src/components/StudentLogin.jsx"
participant Scope as "Session Utils<br/>src/utils/studentScope.js"
participant DB as "Supabase"
participant Router as "Next Router"
User->>Login : Submit name + token
Login->>Login : Validate inputs
Login->>DB : authenticateStudent(name, token)
DB-->>Login : Student row or null
alt Success
Login->>Scope : startStudentSession(student)
Login->>Router : Replace("/home")
else Failure
Login->>User : Show error toast
end
```

**Diagram sources**
- [src/components/StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [src/utils/studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [src/utils/studentScope.js:30-39](file://src/utils/studentScope.js#L30-L39)

**Section sources**
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/utils/studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)

### Chat: Reusable Messaging Component
- Props-driven composition:
  - me: identifies the current side and key.
  - listFilter: filters conversations based on role.
  - loadContacts: async function to fetch available contacts.
  - getPeer: formats peer info for UI.
  - placeholder: custom composer text.
- Features:
  - Conversation list with search and polling.
  - Thread view with message history, replies, edits, deletions, and attachments.
  - Contact picker modal for starting new chats.
  - Robust error handling via toast notifications.

```mermaid
classDiagram
class Chat {
+props me
+props listFilter
+props loadContacts
+props getPeer
+state convs
+state active
+state msgs
+state filter
+state text
+state replyTo
+state editId
+state pending
+state sending
+state picker
+loadConvs()
+loadMsgs(convId)
+openThread(c)
+onSend()
+onPickFile(e)
+onEditSave(id)
+onDelete(id)
}
```

**Diagram sources**
- [src/components/Chat.jsx:15-328](file://src/components/Chat.jsx#L15-L328)

**Section sources**
- [src/components/Chat.jsx:15-328](file://src/components/Chat.jsx#L15-L328)

### Page Components: Composition Patterns and Context Usage
- StudentHome:
  - Consumes StudentContext to access student identity and settings.
  - Fetches announcements, assignments, and attendance data via Supabase.
  - Displays summary cards and quick links.
  - Uses responsive grid classes for layout adaptation.
- StudentProfile:
  - Reads immutable fields from context and allows editing of contact fields.
  - Saves updates via Supabase and logs actions for audit.
  - Provides token copy functionality with feedback.

```mermaid
sequenceDiagram
participant Page as "StudentHome<br/>src/pages_components/StudentHome.jsx"
participant Ctx as "StudentContext"
participant DB as "Supabase"
Page->>Ctx : Read student and settings
Page->>DB : Fetch announcements, assignments, attendance
DB-->>Page : Data arrays
Page->>Page : Compute today's attendance and due assignments
Page-->>Browser : Render dashboard UI
```

**Diagram sources**
- [src/pages_components/StudentHome.jsx:23-57](file://src/pages_components/StudentHome.jsx#L23-L57)
- [src/pages_components/StudentHome.jsx:64-177](file://src/pages_components/StudentHome.jsx#L64-L177)

**Section sources**
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/pages_components/StudentProfile.jsx:1-156](file://src/pages_components/StudentProfile.jsx#L1-L156)

### App Router Route Groups: Authenticated vs Public Routes
- Public routes:
  - app/login/page.jsx renders StudentLogin without shell chrome.
  - app/resultcard/page.jsx is accessible without authentication.
- Authenticated routes:
  - app/(student)/layout.js wraps all pages under this group with StudentShell.
  - Each feature has a thin route file mounting the corresponding page component (e.g., home, profile).

```mermaid
graph LR
Public["Public Routes<br/>app/login, app/resultcard"] --> NoShell["No StudentShell"]
AuthGroup["Authenticated Group<br/>app/(student)/*"] --> ShellWrap["Wrapped by StudentShell"]
ShellWrap --> Pages["Feature Pages<br/>src/pages_components/*"]
```

**Diagram sources**
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [app/(student)/home/page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)
- [app/(student)/profile/page.jsx:1-8](file://app/(student)/profile/page.jsx#L1-L8)

**Section sources**
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [app/(student)/home/page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)
- [app/(student)/profile/page.jsx:1-8](file://app/(student)/profile/page.jsx#L1-L8)
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)

## Dependency Analysis
- StudentShell depends on:
  - Next.js navigation hooks for routing and pathname.
  - Session utilities for storage, validation, and eventing.
  - Supabase indirectly via session resolution and page components.
  - Styles for layout and responsive behavior.
- Page components depend on:
  - StudentContext for shared state.
  - Supabase for data fetching.
  - Utility functions for photo URLs and normalization helpers.
- Chat depends on:
  - chatApi utilities for conversation and message operations.
  - Toast notifications for user feedback.

```mermaid
graph TB
StudentShell["StudentShell"] --> SessionUtils["studentScope.js"]
StudentShell --> Styles["PortalShell.css"]
StudentShell --> Pages["Page Components"]
Pages --> Supabase["supabaseClient.js"]
Pages --> Utilities["utils/*"]
Chat["Chat"] --> ChatAPI["chatApi.js"]
Chat --> Styles
```

**Diagram sources**
- [src/components/StudentShell.jsx:4-27](file://src/components/StudentShell.jsx#L4-L27)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/components/Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/styles/PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)

**Section sources**
- [src/components/StudentShell.jsx:4-27](file://src/components/StudentShell.jsx#L4-L27)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/components/Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/styles/PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)

## Performance Considerations
- Minimize re-renders:
  - Use memoization in Chat for computed lists and maps to avoid unnecessary recalculations.
  - Keep StudentShell’s resolve function stable with useCallback to prevent frequent session re-checks.
- Efficient data fetching:
  - Batch requests where possible (e.g., Promise.all in StudentHome).
  - Poll intervals are conservative (e.g., 5–10 seconds) to balance freshness and performance.
- Responsive layout:
  - CSS media queries collapse sidebar and adjust padding for smaller screens.
  - Grid classes adapt card layouts across breakpoints.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid or expired session:
  - StudentShell clears session and redirects to login when stored session does not match database records.
  - Users see a toast indicating session invalidity and are prompted to sign in again.
- Network errors during scope resolution:
  - StudentShell shows an error screen with a Retry button to re-attempt loading.
- Disabled or suspended portal access:
  - StudentShell displays a locked screen explaining access status and offers sign-out.
- Login failures:
  - StudentLogin shows descriptive toasts for missing inputs, mismatched credentials, or connection errors.

**Section sources**
- [src/components/StudentShell.jsx:55-134](file://src/components/StudentShell.jsx#L55-L134)
- [src/components/StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)

## Conclusion
The JMI School Student Portal employs a clean separation between authenticated shell and page components, leveraging Next.js App Router route groups to enforce access control. StudentShell centralizes authentication, navigation, and context provisioning, while page components focus on domain-specific logic and data fetching. Reusable components like Chat encapsulate complex interactions and can be adapted through props. Context usage minimizes prop drilling and keeps shared state accessible throughout the authenticated subtree. Responsive design ensures usability across devices, and robust error handling improves user experience.