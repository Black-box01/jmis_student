# Project Overview

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [next.config.mjs](file://next.config.mjs)
- [app/layout.jsx](file://app/layout.jsx)
- [app/(student)/layout.js](file://app/(student)/layout.js)
- [src/components/StudentShell.jsx](file://src/components/StudentShell.jsx)
- [src/components/StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [app/login/page.jsx](file://app/login/page.jsx)
- [src/utils/studentScope.js](file://src/utils/studentScope.js)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [src/pages_components/StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [app/(student)/home/page.jsx](file://app/(student)/home/page.jsx)
- [app/(student)/chat/page.jsx](file://app/(student)/chat/page.jsx)
- [src/components/Chat.jsx](file://src/components/Chat.jsx)
</cite>

## Table of Contents
1. Introduction
2. Project Structure
3. Core Components
4. Architecture Overview
5. Detailed Component Analysis
6. Dependency Analysis
7. Performance Considerations
8. Troubleshooting Guide
9. Conclusion

## Introduction
The JMI School Student Portal is a student-facing educational platform built with Next.js for Jeshurun Montessori International School (JMIS). It provides students with a secure, intuitive dashboard to access academic information, manage assignments and attendance, communicate with teachers and the school office, and view their profile and results. The portal emphasizes simplicity and reliability: students sign in using their registered full name and an access token issued by the school, then navigate a consistent shell that presents announcements, upcoming work, and quick links to key features.

Key goals:
- Provide a single, branded entry point for students to engage with school data.
- Offer real-time communication between students and school staff.
- Present academic information clearly and consistently across pages.
- Maintain a simple, secure authentication flow based on tokens rather than email/password accounts.

Target audience:
- Students at JMIS who need to check results, assignments, attendance, notes, lesson coverage, participation, reviews, announcements, messages, and their profile.

## Project Structure
The project follows the Next.js App Router structure:
- app/: Top-level routes and layouts.
  - app/(student)/: Grouped authenticated routes rendered inside the StudentShell.
  - app/login/: Public login route.
  - app/resultcard/: Results card page.
  - app/layout.jsx: Root layout with global styles and metadata.
- src/: Application logic and shared components.
  - src/components/: Reusable UI components (shell, chat, login).
  - src/pages_components/: Page-specific React components used by App Router pages.
  - src/utils/: Utilities for auth/session, chat API, photo handling, subject helpers.
  - src/styles/: Shared CSS files for portal styling.
  - src/supabaseClient.js: Supabase client initialization.

```mermaid
graph TB
A["Next.js App Router<br/>app/"] --> B["Root Layout<br/>app/layout.jsx"]
A --> C["Student Routes Group<br/>app/(student)/"]
A --> D["Public Login<br/>app/login/page.jsx"]
C --> E["Student Shell<br/>src/components/StudentShell.jsx"]
C --> F["Pages<br/>home, assignments, attendance, chat, etc."]
F --> G["Page Components<br/>src/pages_components/*"]
H["Shared Components<br/>src/components/*"] --> F
I["Utilities<br/>src/utils/*"] --> H
I --> F
J["Supabase Client<br/>src/supabaseClient.js"] --> I
```

**Diagram sources**
- [app/layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [app/layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
- StudentShell: Provides the authenticated shell, sidebar navigation, session validation, and context for the signed-in student. It enforces access control, handles disabled/blocked states, and renders the top bar with student details.
- StudentLogin: Handles student sign-in using full name and access token, validates credentials, starts a local session, and redirects to the dashboard.
- Chat: Reusable messaging component supporting conversations, message history, attachments, reply-to, edit/delete, and contact picker. Used by the student chat page.
- StudentHome: Dashboard showing greeting, attendance snapshot, upcoming assignments, and latest announcements for the student’s class.

These components are wired together via:
- Next.js App Router pages under app/(student) and app/login.
- Context (StudentContext) for sharing student scope and actions.
- Local storage-based session utilities for lightweight, token-gated access.
- Supabase client for data queries and operations.

**Section sources**
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/components/Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

## Architecture Overview
The portal uses a layered architecture:
- Presentation layer: Next.js App Router pages render React components.
- Shell layer: StudentShell wraps all authenticated routes, providing navigation, session checks, and context.
- Feature layer: Page components implement specific features (dashboard, assignments, attendance, chat, etc.).
- Data layer: Supabase client performs queries and mutations against the database.
- Utilities: Session management, chat API, and other helpers encapsulate business logic.

```mermaid
graph TB
subgraph "Presentation"
P1["app/(student)/home/page.jsx"]
P2["app/(student)/chat/page.jsx"]
P3["app/login/page.jsx"]
end
subgraph "Shell & Context"
S1["StudentShell.jsx"]
Ctx["StudentContext"]
end
subgraph "Features"
F1["StudentHome.jsx"]
F2["Chat.jsx"]
end
subgraph "Data"
U1["studentScope.js"]
U2["chatApi.js"]
DB["Supabase Database"]
end
P1 --> F1
P2 --> F2
P3 --> S1
F1 --> S1
F2 --> S1
S1 --> Ctx
F1 --> U1
F2 --> U2
U1 --> DB
U2 --> DB
```

**Diagram sources**
- [app/(student)/home/page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)
- [app/(student)/chat/page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/components/Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Detailed Component Analysis

### Authentication Flow
Students authenticate using their full name and an access token. The flow:
- User submits name and token on the login page.
- The system verifies the pair against the student table.
- On success, a local session is created and the user is redirected to the dashboard.
- The shell validates the session on load and re-validates periodically; invalid sessions redirect to login.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "StudentLogin.jsx"
participant SS as "studentScope.js"
participant DB as "Supabase"
participant SH as "StudentShell.jsx"
U->>L : Submit name + token
L->>SS : authenticateStudent(name, token)
SS->>DB : Query jmis_student by token and name
DB-->>SS : Student row or null
SS-->>L : Student or error
L->>SS : startStudentSession(student)
L->>U : Redirect to /home
U->>SH : Navigate to /home
SH->>SS : fetchStudentScope()
SS->>DB : Validate stored session
DB-->>SS : Scope object or null
SH-->>U : Render dashboard or redirect to /login
```

**Diagram sources**
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

**Section sources**
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

### Student Shell and Navigation
The StudentShell:
- Validates the session and resolves the student scope.
- Handles disabled/blocked statuses and shows appropriate messages.
- Renders a sidebar with navigation items and a top bar with student info.
- Provides StudentContext with student data, sign-out, and reload functions.

```mermaid
flowchart TD
Start(["Load StudentShell"]) --> CheckSession["Check stored session"]
CheckSession --> |No session| RedirectLogin["Redirect to /login"]
CheckSession --> |Has session| FetchScope["fetchStudentScope()"]
FetchScope --> Valid{"Valid scope?"}
Valid --> |No| ClearSession["Clear session and show toast"]
ClearSession --> RedirectLogin
Valid --> |Yes| StatusCheck{"Portal status blocked/suspended?"}
StatusCheck --> |Yes| ShowDisabled["Show disabled state"]
StatusCheck --> |No| Ready["Render shell and context"]
Ready --> Sidebar["Render sidebar navigation"]
Ready --> Topbar["Render top bar with student info"]
```

**Diagram sources**
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### Messaging System (Chat)
The Chat component supports:
- Listing conversations and opening threads.
- Polling for new messages and conversation updates.
- Sending text and attachments with size limits.
- Reply-to, edit, delete, copy, and attachment preview.
- Contact picker to start new chats with admin or teacher contacts.

```mermaid
sequenceDiagram
participant U as "User"
participant CH as "Chat.jsx"
participant API as "chatApi.js"
participant DB as "Supabase"
U->>CH : Open Messages
CH->>API : listConversations(filter)
API->>DB : Query conversations
DB-->>API : Conversations
API-->>CH : Conversations
CH->>CH : Poll every 10s
U->>CH : Select conversation
CH->>API : getMessages(convId)
API->>DB : Query messages
DB-->>API : Messages
API-->>CH : Messages
CH->>CH : Poll every 5s
U->>CH : Send message (+ optional attachment)
CH->>API : sendMessage(...)
API->>DB : Insert message/attachment
DB-->>API : Success
API-->>CH : Success
CH->>CH : Refresh messages and conversations
```

**Diagram sources**
- [src/components/Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)

**Section sources**
- [src/components/Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)

### Dashboard (StudentHome)
The dashboard:
- Greets the student and displays current session and term.
- Shows attendance snapshot (days present, today’s sign-in).
- Lists upcoming assignments due soon.
- Displays latest announcements relevant to the student’s class.
- Provides quick links to key sections.

```mermaid
flowchart TD
Load(["Mount StudentHome"]) --> FetchData["Fetch announcements, assignments, attendance"]
FetchData --> Process["Filter by class and student name"]
Process --> Render["Render dashboard cards and lists"]
Render --> QuickLinks["Render quick links"]
```

**Diagram sources**
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

**Section sources**
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

## Dependency Analysis
Core dependencies and roles:
- next: 16.1.0 — Framework powering the App Router and server/client rendering.
- react/react-dom: 19.2.3 — UI library and DOM bindings.
- @supabase/supabase-js: ^2.89.0 — Client for database and storage interactions.
- bootstrap: ^5.3.8 — CSS framework applied globally.
- react-bootstrap: ^2.10.10 — React components for Bootstrap.
- react-icons: ^5.5.0 — Icon set used across UI.
- react-toastify: ^11.0.5 — Toast notifications for user feedback.

Environment configuration:
- NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are exposed to the client via next.config.mjs.
- NEXT_PUBLIC_ADMIN_URL and NEXT_PUBLIC_WEBSITE_URL are also exposed for external links.

```mermaid
graph LR
N["next@16.1.0"] --> R["react@19.2.3"]
N --> RD["react-dom@19.2.3"]
R --> RB["react-bootstrap@^2.10.10"]
R --> RI["react-icons@^5.5.0"]
R --> RT["react-toastify@^11.0.5"]
N --> SB["@supabase/supabase-js@^2.89.0"]
N --> BS["bootstrap@^5.3.8"]
```

**Diagram sources**
- [package.json:1-31](file://package.json#L1-L31)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)

**Section sources**
- [package.json:1-31](file://package.json#L1-L31)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)

## Performance Considerations
- Minimize unnecessary re-renders by leveraging React.memo where appropriate and avoiding heavy computations in render paths.
- Use pagination or virtualization for large lists (e.g., announcements, assignments, messages).
- Debounce search inputs in chat and other search interfaces.
- Prefer server-side data fetching where possible to reduce client bundle size and improve initial load time.
- Optimize images and assets; use lazy loading for off-screen content.
- Cache frequently accessed data using Supabase caching strategies or application-level caches when appropriate.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid or expired session:
  - Symptom: Redirected to login or shown “session no longer valid.”
  - Cause: Stored session does not match a student record or token changed.
  - Resolution: Sign out and sign in again; ensure correct full name and token.
- Portal disabled or suspended:
  - Symptom: “Portal disabled” screen with lock icon.
  - Cause: Student’s portal_status is blocked or suspended.
  - Resolution: Contact the school office to review access.
- Network errors during scope resolution:
  - Symptom: Error state with retry button.
  - Cause: Supabase query failed or network connectivity issue.
  - Resolution: Retry after checking connection; verify environment variables.
- Chat send failures:
  - Symptom: Toast error on send.
  - Cause: Attachment too large or server error.
  - Resolution: Reduce file size (max 2 MB), retry sending.

**Section sources**
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/components/Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)

## Conclusion
The JMI School Student Portal delivers a focused, secure experience for JMIS students, centered around a robust shell, straightforward authentication, and clear presentation of academic data. With Next.js App Router, React, Supabase, and Bootstrap, it balances modern web practices with simplicity. The architecture separates concerns cleanly, enabling maintainable feature development and reliable user experiences. For non-technical stakeholders, the portal provides essential tools for students to stay informed and engaged with their school life. For technical teams, the codebase offers clear patterns for extending features, improving performance, and ensuring security through token-based access.

[No sources needed since this section summarizes without analyzing specific files]