# Architecture Overview

<cite>
**Referenced Files in This Document**
- [layout.jsx](file://app/layout.jsx)
- [layout.js](file://app/(student)/layout.js)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [page.jsx (login)](file://app/login/page.jsx)
- [page.jsx (home)](file://app/(student)/home/page.jsx)
- [page.jsx (results)](file://app/(student)/results/page.jsx)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [supabaseClient.js](file://src/supabaseClient.js)
- [studentScope.js](file://src/utils/studentScope.js)
- [authUtils.js](file://src/utils/authUtils.js)
- [chatApi.js](file://src/utils/chatApi.js)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [next.config.mjs](file://next.config.mjs)
- [package.json](file://package.json)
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
This document describes the architecture of the JMI School Student Portal, a Next.js App Router application that provides authenticated student access to school features such as announcements, assignments, attendance, results, notes, lesson plans, participation, reviews, scheme of work, chat, and profile. The system uses token-based authentication with Supabase for data access and real-time capabilities, and integrates email notifications through an internal API endpoint.

The portal separates route groups for authenticated student routes under app/(student), protected by a shared layout that renders the StudentShell component. Page components are thin wrappers around reusable UI components located in src/pages_components. Data flows from client-side components through utility modules to Supabase, with session state managed via localStorage and cross-tab events.

## Project Structure
The application follows Next.js App Router conventions:
- Root layout defines global styles and metadata.
- Route group (student) wraps all authenticated pages with a consistent shell and guard logic.
- Login is a standalone route outside the group.
- Each feature page is a small wrapper importing a corresponding page component from src/pages_components.
- Shared utilities encapsulate authentication, scope resolution, chat operations, and email notifications.
- Environment configuration exposes Supabase credentials and external URLs.

```mermaid
graph TB
A["Root Layout<br/>app/layout.jsx"] --> B["Student Group Layout<br/>app/(student)/layout.js"]
B --> C["StudentShell<br/>src/components/StudentShell.jsx"]
C --> D["Page Components<br/>src/pages_components/*"]
A --> E["Login Page<br/>app/login/page.jsx"]
E --> F["StudentLogin<br/>src/components/StudentLogin.jsx"]
D --> G["Supabase Client<br/>src/supabaseClient.js"]
C --> H["Student Scope & Session<br/>src/utils/studentScope.js"]
D --> I["Chat API Layer<br/>src/utils/chatApi.js"]
D --> J["Email Notification Service<br/>src/api/emailNotificationService.js"]
```

**Diagram sources**
- [layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [page.jsx (login):1-6](file://app/login/page.jsx#L1-L6)
- [page.jsx (home):1-8](file://app/(student)/home/page.jsx#L1-L8)
- [page.jsx (results):1-8](file://app/(student)/results/page.jsx#L1-L8)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

**Section sources**
- [layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)
- [package.json:1-31](file://package.json#L1-L31)

## Core Components
- StudentShell: Main layout for authenticated routes; manages session validation, navigation sidebar, user header, sign-out, and error/disabled states. Provides a React context carrying the current student scope and actions.
- StudentLogin: Handles name + token login, validates against Supabase, stores session, and redirects to the dashboard.
- Page Wrappers: Thin route components that render feature-specific page components from src/pages_components.
- Feature Pages: Reusable UI components implementing domain logic and data fetching (e.g., StudentHome).
- Utilities:
  - studentScope: Session storage, authentication, scope resolution, and session change events.
  - chatApi: Chat conversations, messages, attachments, and contact discovery.
  - authUtils: Role helpers for staff/admin/teacher/dev (used across portals).
  - supabaseClient: Centralized Supabase client initialization.
- Email Notification Service: Sends emails via an internal API endpoint using recipients configured in settings.

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [page.jsx (home):1-8](file://app/(student)/home/page.jsx#L1-L8)
- [page.jsx (results):1-8](file://app/(student)/results/page.jsx#L1-L8)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

## Architecture Overview
The portal uses a layered architecture:
- Presentation layer: Next.js pages and React components (StudentShell, StudentLogin, feature pages).
- Business logic layer: Utility modules handling authentication, scope, chat, and notifications.
- Data access layer: Supabase client for database queries, storage, and potential real-time subscriptions.
- External integrations: Email sending via an internal API endpoint; environment-driven URLs for admin and website links.

```mermaid
graph TB
subgraph "Presentation"
P1["StudentShell"]
P2["StudentLogin"]
P3["Feature Pages<br/>(StudentHome, etc.)"]
end
subgraph "Business Logic"
B1["studentScope"]
B2["chatApi"]
B3["authUtils"]
B4["emailNotificationService"]
end
subgraph "Data Access"
D1["Supabase Client"]
end
subgraph "External Services"
E1["Supabase DB & Storage"]
E2["Email API (/api/send-email)"]
end
P1 --> B1
P2 --> B1
P3 --> B1
P3 --> B2
P3 --> B4
B1 --> D1
B2 --> D1
B4 --> E2
D1 --> E1
```

**Diagram sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Authentication Flow (Login to Protected Routes)
Students authenticate using their full registered name and a result access token. On success, a lightweight session is stored locally and validated on subsequent loads. The student shell enforces protection by checking for a valid session and resolving the student scope before rendering content.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "StudentLogin"
participant S as "studentScope"
participant R as "Router"
participant Shell as "StudentShell"
participant DB as "Supabase"
U->>L : Enter name + token
L->>S : authenticateStudent(name, token)
S->>DB : Query jmis_student by token + name
DB-->>S : Student record or null
alt Valid
S-->>L : Student object
L->>S : startStudentSession(student)
L->>R : Navigate to /home
R->>Shell : Render student group layout
Shell->>S : fetchStudentScope()
S->>DB : Validate id + token
DB-->>S : Scope (student + settings)
Shell-->>U : Dashboard with sidebar
else Invalid
S-->>L : null/error
L-->>U : Show error toast
end
```

**Diagram sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

**Section sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

### StudentShell Responsibilities and State Management
StudentShell orchestrates:
- Session validation and redirection to login when missing.
- Scope resolution including student details and settings.
- Handling disabled/blocked students with appropriate messaging.
- Providing a React context with student data, sign-out, and reload functions.
- Rendering sidebar navigation and top bar with contextual info.

```mermaid
flowchart TD
Start(["Mount StudentShell"]) --> CheckSession{"Stored session exists?"}
CheckSession --> |No| Redirect["Redirect to /login"]
CheckSession --> |Yes| Resolve["fetchStudentScope()"]
Resolve --> Valid{"Valid student?"}
Valid --> |No| Clear["Clear session<br/>Show toast"] --> Redirect
Valid --> |Yes| Status{"Portal status blocked/suspended?"}
Status --> |Yes| Disabled["Render disabled view"]
Status --> |No| Ready["Render shell with context"]
Redirect --> End(["Exit"])
Disabled --> End
Ready --> End
```

**Diagram sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### Data Flow Patterns (Dashboard and Real-Time Capabilities)
The dashboard demonstrates typical data flow:
- Reads student context from StudentShell’s context.
- Fetches announcements, assignments, and attendance concurrently via Supabase.
- Filters data based on class and current date.
- Renders aggregated metrics and lists.

Real-time subscriptions can be added where needed (e.g., chat or live updates) using Supabase’s real-time features through the same client.

```mermaid
sequenceDiagram
participant Page as "StudentHome"
participant Ctx as "StudentContext"
participant SB as "Supabase Client"
Page->>Ctx : Read student.scope
Page->>SB : Query announcements, assignments, attendance
SB-->>Page : Data arrays
Page->>Page : Filter by class/date
Page-->>Page : Render dashboard cards and lists
```

**Diagram sources**
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

### Chat Data Layer
The chat module abstracts conversation lifecycle, message operations, attachment uploads, and teacher discovery:
- Open or reuse conversations per student-school pair.
- List conversations with filters.
- Send, edit, delete messages.
- Upload attachments to Supabase storage with size limits.
- Discover class teachers via staff assignments or class assignment fallback.

```mermaid
flowchart TD
A["Open Conversation"] --> B{"Existing pair_key?"}
B --> |Yes| ReturnConv["Return existing conversation"]
B --> |No| Insert["Insert new conversation"]
Insert --> ReturnConv
ReturnConv --> MsgOps["Send/Edit/Delete Messages"]
MsgOps --> Attach["Upload Attachment"]
Attach --> UpdateConv["Update conversation timestamp"]
```

**Diagram sources**
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

**Section sources**
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

### Email Notifications Integration
The email service retrieves recipients from settings and sends emails via an internal API endpoint:
- Reads admin and additional emails from settings.
- Constructs recipient list.
- Posts to /api/send-email with subject, message, and recipients.
- Returns success/failure with optional messageId.

```mermaid
sequenceDiagram
participant UI as "Feature Page"
participant Email as "emailNotificationService"
participant API as "/api/send-email"
UI->>Email : sendEmailNotification(subject, message, recipients?)
Email->>Email : getEmailRecipients()
Email->>API : POST {subject, message, recipients}
API-->>Email : {success, messageId?}
Email-->>UI : Result
```

**Diagram sources**
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

**Section sources**
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

## Dependency Analysis
Key dependencies and relationships:
- Next.js App Router organizes routes and layouts.
- StudentShell depends on studentScope for session and scope management.
- Feature pages depend on Supabase client for data retrieval.
- Chat module depends on Supabase storage and database tables.
- Email service depends on settings and an internal API endpoint.
- Environment variables expose Supabase credentials and external URLs.

```mermaid
graph LR
Shell["StudentShell"] --> Scope["studentScope"]
Login["StudentLogin"] --> Scope
Home["StudentHome"] --> Scope
Home --> SB["supabaseClient"]
Chat["chatApi"] --> SB
Email["emailNotificationService"] --> API["/api/send-email"]
Config["next.config.mjs"] --> Env["Environment Variables"]
Env --> SB
```

**Diagram sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)

**Section sources**
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)
- [package.json:1-31](file://package.json#L1-L31)

## Performance Considerations
- Concurrent data fetching: Use parallel queries (as seen in the dashboard) to reduce latency.
- Local session caching: Store minimal session data to avoid repeated network calls for identity checks.
- Pagination and limits: Apply limits to large datasets (e.g., announcements, assignments) to improve load times.
- Error resilience: Graceful degradation for non-critical data (e.g., best-effort dashboard loading).
- Storage constraints: Enforce attachment size limits to prevent performance issues.
- Environment configuration: Ensure correct Supabase endpoints and keys to avoid unnecessary retries.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid or expired token: The shell clears the session and redirects to login when scope resolution fails.
- Network errors: Toast notifications inform users to retry; retry button available in error state.
- Blocked/suspended accounts: Shell displays a disabled view with sign-out option.
- Missing email recipients: Email service logs warnings and returns failure without sending.
- Storage upload failures: Chat module throws errors for invalid files or storage issues.

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

## Conclusion
The JMI School Student Portal leverages Next.js App Router with a clear separation between presentation, business logic, and data access layers. Token-based authentication ensures secure access to protected routes, while Supabase provides robust data and storage capabilities. The modular design enables scalable feature development and maintainable code organization. Deployment considerations include configuring environment variables for Supabase and ensuring the email API endpoint is available.

[No sources needed since this section summarizes without analyzing specific files]