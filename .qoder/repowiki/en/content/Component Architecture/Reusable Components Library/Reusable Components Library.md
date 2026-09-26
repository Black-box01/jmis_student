# Reusable Components Library

<cite>
**Referenced Files in This Document**
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [Chat.jsx](file://src/components/Chat.jsx)
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
- [chatApi.js](file://src/utils/chatApi.js)
- [layout.js](file://app/(student)/layout.js)
- [page.jsx](file://app/login/page.jsx)
- [PortalShell.css](file://src/styles/PortalShell.css)
- [Chat.css](file://src/styles/Chat.css)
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
10. [Appendices](#appendices)

## Introduction
This document describes a reusable component library for the student portal, focusing on:
- StudentShell layout with responsive navigation, sidebar management, and route protection
- StudentLogin authentication form and session management
- Chat messaging components (shared chat UI and student-specific integration)
- StudentChat interface wiring identity and contacts to the shared chat

It explains component interfaces, props APIs, event handling patterns, state management, real-time messaging behavior, conversation management, file sharing, and integration points with other application components.

## Project Structure
The library is organized into:
- Components: StudentShell, StudentLogin, Chat, StudentChat
- Utilities: studentScope (session/auth), chatApi (messaging and storage)
- App routes: grouped student routes wrapped by StudentShell; login page renders StudentLogin
- Styles: PortalShell.css for shell and login chrome; Chat.css for messaging UI

```mermaid
graph TB
subgraph "App Routes"
L["(student)/layout.js"]
LP["login/page.jsx"]
end
subgraph "Components"
SS["StudentShell.jsx"]
SL["StudentLogin.jsx"]
CHAT["Chat.jsx"]
SC["StudentChat.jsx"]
end
subgraph "Utilities"
SCOPE["studentScope.js"]
API["chatApi.js"]
end
subgraph "Styles"
PS["PortalShell.css"]
CS["Chat.css"]
end
L --> SS
LP --> SL
SS --> SCOPE
SL --> SCOPE
SC --> CHAT
CHAT --> API
SS --> PS
SL --> PS
CHAT --> CS
```

**Diagram sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

**Section sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

## Core Components
- StudentShell: Provides authenticated layout, sidebar navigation, context provider, and route protection based on stored session and student status.
- StudentLogin: Handles sign-in using full name and result token, validates credentials, starts a client session, and redirects to the dashboard.
- Chat: Shared messaging UI supporting conversations, messages, replies, edits, deletions, attachments, and contact discovery via injected functions.
- StudentChat: Adaptor that injects student identity, filters, and contact list into the shared Chat component.

Key responsibilities:
- Authentication and session lifecycle (StudentShell, StudentLogin, studentScope)
- Layout and navigation (StudentShell)
- Real-time-ish messaging and file sharing (Chat + chatApi)
- Student-specific wiring (StudentChat)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

## Architecture Overview
The system uses Next.js routing with a grouped layout for authenticated student pages. StudentShell wraps all child routes, guards access, and provides a React context with student scope and actions. The login flow authenticates against the database and persists a lightweight session. The chat system is decoupled from auth: it receives identity through props and communicates with Supabase via chatApi.

```mermaid
sequenceDiagram
participant U as "User"
participant R as "Next Router"
participant S as "StudentShell"
participant A as "studentScope"
participant C as "Chat"
participant D as "Supabase"
U->>R : Navigate to /home
R->>S : Render layout
S->>A : getStoredSession()
alt No session
S-->>R : Redirect to /login
else Session exists
S->>A : fetchStudentScope()
A->>D : Validate token and load settings
D-->>A : {student, settings}
A-->>S : scope
S-->>U : Render shell with sidebar and content
end
U->>C : Open Messages
C->>D : listConversations(getMessages/sendMessage/uploadAttachment)
D-->>C : Conversations/Messages/Files
```

**Diagram sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:48-102](file://src/components/StudentShell.jsx#L48-L102)
- [studentScope.js:20-110](file://src/utils/studentScope.js#L20-L110)
- [Chat.jsx:50-118](file://src/components/Chat.jsx#L50-L118)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)

## Detailed Component Analysis

### StudentShell
Responsibilities:
- Route protection: checks stored session, validates scope, handles disabled/suspended students, and redirects to login when needed.
- Context provider: exposes student data, signOut, and reload methods via StudentContext.
- Navigation: renders a responsive sidebar with active state detection and collapse toggle.
- Topbar: shows student name, class, session, term, and optional link to school website.

Props API:
- children: ReactNode — content rendered inside the shell

Internal state:
- phase: "checking" | "ready" | "disabled" | "signedout" | "error"
- scope: resolved student + settings
- collapsed: boolean controlling sidebar width

Event handling:
- on mount: resolve session and subscribe to cross-tab session changes
- signOut: clears session and navigates to login

State management approach:
- Local state for UI phases and sidebar
- Context for shared student scope across nested components
- Side effects for polling and subscriptions

Security considerations:
- Validates stored session against DB on each load
- Blocks access if portal_status indicates blocked or suspended
- Uses environment variable for external links with safe attributes

Responsive behavior:
- Sidebar collapses automatically on small screens via CSS media query
- Active nav item highlights based on current pathname

```mermaid
flowchart TD
Start(["Mount StudentShell"]) --> Check["Check stored session"]
Check --> |Missing| Redirect["Redirect to /login"]
Check --> |Present| Fetch["fetchStudentScope()"]
Fetch --> Valid{"Valid and not disabled?"}
Valid --> |No| Disabled["Show disabled screen or error"]
Valid --> |Yes| Ready["Set phase=ready, provide context"]
Ready --> Render["Render sidebar + topbar + children"]
Render --> Poll["Subscribe to session changes"]
```

**Diagram sources**
- [StudentShell.jsx:48-102](file://src/components/StudentShell.jsx#L48-L102)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [PortalShell.css:113-250](file://src/styles/PortalShell.css#L113-L250)

### StudentLogin
Responsibilities:
- Collects full name and access token
- Authenticates against the database
- Starts a client session and redirects to /home

Props API: None (self-contained)

State:
- name, token, showToken, busy

Events:
- Form submit triggers authenticateStudent, then startStudentSession and router.replace("/home")

Error handling:
- Validates inputs
- Shows toast errors for invalid credentials or network issues

Security:
- Token-based authentication without email/password accounts
- Stores minimal session payload (id, token) in localStorage

```mermaid
sequenceDiagram
participant U as "User"
participant F as "StudentLogin"
participant A as "studentScope"
participant R as "Router"
U->>F : Enter name + token
U->>F : Submit
F->>A : authenticateStudent(name, token)
A-->>F : student or null
alt Success
F->>A : startStudentSession(student)
F->>R : replace("/home")
else Failure
F-->>U : Show error toast
end
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)

**Section sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:20-45](file://src/utils/studentScope.js#L20-L45)
- [PortalShell.css:22-111](file://src/styles/PortalShell.css#L22-L111)

### Chat (Shared Messaging UI)
Responsibilities:
- Conversation list with search
- Thread view with message history, replies, edits, deletions, and copy
- Composer with auto-growing textarea, reply indicator, attachment upload, and send
- Contact picker modal to start new chats

Props API:
- me: object with side ("student"|"school"), key (unique sender id), name
- listFilter: filter object passed to listConversations (e.g., { studentId })
- loadContacts: async function returning available contacts
- getPeer: function mapping a conversation to { title, subtitle }
- placeholder: string for composer placeholder text

State:
- convs, active, msgs, loadingMsgs, filter, text, replyTo, editId, editText, pending, sending, picker

Data flows:
- listConversations polled every 10 seconds
- getMessages loaded on thread open and polled every 5 seconds
- sendMessage inserts message and updates conversation timestamp
- uploadAttachment enforces 2 MB limit and stores files in a public bucket
- editMessage and deleteMessage update message state locally after server confirmation

File sharing:
- Accepts images and common document types
- Displays images inline; other files shown as downloadable links with size formatting

Accessibility and UX:
- Auto-scroll to latest message
- Reply bar shows quoted message preview
- Day separators group messages
- Responsive single-pane mode on small screens

```mermaid
sequenceDiagram
participant U as "User"
participant C as "Chat"
participant API as "chatApi"
participant S as "Supabase Storage"
U->>C : Type message + attach file
C->>API : uploadAttachment(file)
API->>S : Upload file
S-->>API : Public URL
API-->>C : {url, name, mime, size}
C->>API : sendMessage({conversationId, me, body, attachment})
API-->>C : inserted message
C->>API : getMessages(conversationId)
API-->>C : messages
C-->>U : Append message and refresh list
```

**Diagram sources**
- [Chat.jsx:108-128](file://src/components/Chat.jsx#L108-L128)
- [chatApi.js:78-127](file://src/utils/chatApi.js#L78-L127)

**Section sources**
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

### StudentChat
Responsibilities:
- Injects student identity derived from StudentContext
- Builds listFilter scoped to the current student
- Loads contacts: School Admin/Office plus class teachers discovered by class
- Maps conversations to peer labels for display

Props API: None (consumes context)

Integration pattern:
- Reads student from StudentContext provided by StudentShell
- Uses findClassTeachers to discover teachers for the student’s class
- Passes me, listFilter, loadContacts, getPeer to Chat

```mermaid
classDiagram
class StudentChat {
+render()
}
class Chat {
+props : me, listFilter, loadContacts, getPeer, placeholder
}
class StudentContext {
+student
}
StudentChat --> Chat : "renders"
StudentChat --> StudentContext : "reads"
```

**Diagram sources**
- [StudentChat.jsx:11-47](file://src/components/StudentChat.jsx#L11-L47)
- [Chat.jsx:33-49](file://src/components/Chat.jsx#L33-L49)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)

**Section sources**
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)

## Dependency Analysis
- StudentShell depends on studentScope for session validation and context propagation.
- StudentLogin depends on studentScope for authentication and session creation.
- StudentChat depends on StudentShell’s context and chatApi for contact discovery.
- Chat depends on chatApi for all messaging operations and storage.
- Styles are isolated per feature (PortalShell.css for shell/login, Chat.css for messaging).

```mermaid
graph LR
SS["StudentShell.jsx"] --> SCOPE["studentScope.js"]
SL["StudentLogin.jsx"] --> SCOPE
SC["StudentChat.jsx"] --> SS
SC --> API["chatApi.js"]
CHAT["Chat.jsx"] --> API
SS --> PS["PortalShell.css"]
SL --> PS
CHAT --> CS["Chat.css"]
```

**Diagram sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

## Performance Considerations
- Polling intervals:
  - Conversation list refreshed every 10 seconds
  - Message list refreshed every 5 seconds while a thread is open
  - Consider debouncing or switching to WebSocket/event-driven updates for high-volume scenarios
- Attachment limits:
  - 2 MB per file enforced client-side before upload
- Rendering optimizations:
  - Memoized computed values (visibleConvs, filteredContacts, byId) reduce re-renders
  - Auto-growing textarea capped at max height prevents excessive DOM growth
- Network efficiency:
  - getMessages limited to last 500 entries per conversation
  - listConversations limited to 200 entries

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid or expired session:
  - Symptom: Redirected to login or “Your session is no longer valid”
  - Cause: Stored token no longer matches DB record
  - Resolution: Sign out and sign in again
- Blocked or suspended student:
  - Symptom: “Portal disabled” screen
  - Cause: Student portal_status set to blocked or suspended
  - Resolution: Contact school office; use sign out to return to login
- Network errors during auth or messaging:
  - Symptom: Toast errors indicating connection issues
  - Cause: Database or storage unavailability
  - Resolution: Retry operation; check connectivity
- File upload failures:
  - Symptom: Upload error toast
  - Cause: Exceeds 2 MB limit or storage permission error
  - Resolution: Reduce file size; verify storage bucket permissions

**Section sources**
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [Chat.jsx:120-128](file://src/components/Chat.jsx#L120-L128)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

## Conclusion
The library provides a cohesive, reusable foundation for the student portal:
- StudentShell ensures secure, consistent layout and navigation with robust session guarding
- StudentLogin offers a simple, token-based authentication flow suitable for students without account credentials
- Chat delivers a flexible, shared messaging UI with real-time-like updates, replies, edits, deletions, and file sharing
- StudentChat adapts the shared chat to the student context, discovering relevant contacts dynamically

Integration patterns emphasize separation of concerns: identity and session logic live in utilities and shell, while the chat UI remains agnostic and configurable via props.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Usage Examples and Integration Patterns
- Wrap all authenticated student routes with StudentShell via the grouped layout to enforce access control and provide context.
- Use StudentLogin on the login page to authenticate students and redirect to the dashboard upon success.
- Embed StudentChat within any student page to enable messaging; it will read identity from context and render the shared Chat UI.
- For customizing the chat experience, adjust the placeholder prop and ensure loadContacts returns appropriate contacts for your audience.

**Section sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [StudentChat.jsx:11-47](file://src/components/StudentChat.jsx#L11-L47)
- [Chat.jsx:33-49](file://src/components/Chat.jsx#L33-L49)