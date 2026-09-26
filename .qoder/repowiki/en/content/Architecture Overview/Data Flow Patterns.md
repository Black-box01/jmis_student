# Data Flow Patterns

<cite>
**Referenced Files in This Document**
- [supabaseClient.js](file://src/supabaseClient.js)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [StudentAssignments.jsx](file://src/pages_components/StudentAssignments.jsx)
- [StudentAnnouncements.jsx](file://src/pages_components/StudentAnnouncements.jsx)
- [StudentAttendance.jsx](file://src/pages_components/StudentAttendance.jsx)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
- [Chat.jsx](file://src/components/Chat.jsx)
- [chatApi.js](file://src/utils/chatApi.js)
- [photo.js](file://src/utils/photo.js)
- [layout.js](file://app/(student)/layout.js)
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
This document explains how data flows from the Supabase database to UI components in the JMI School Student Portal. It covers client-side fetching, caching strategies, real-time-like updates via polling, and the Resource Kit factory pattern used to create consistent read-only pages for academic resources. It also documents error handling, loading states, optimistic updates where applicable, and the relationship between business logic utilities and presentation components that keep data flow clean and predictable.

## Project Structure
The student portal is a Next.js application with:
- A shell layout that guards routes, resolves the signed-in student scope, and provides context to all pages.
- Page components under app/(student) that render feature screens (home, assignments, attendance, announcements, chat, etc.).
- Feature page implementations under src/pages_components that fetch data from Supabase and present it using shared UI patterns.
- Shared utilities for authentication scope, chat API, and photo URL resolution.
- A single Supabase client instance for all data operations.

```mermaid
graph TB
Layout["app/(student)/layout.js"] --> Shell["src/components/StudentShell.jsx"]
Shell --> Scope["src/utils/studentScope.js"]
Shell --> Pages["app/(student)/* pages"]
Pages --> Features["src/pages_components/*"]
Features --> Client["src/supabaseClient.js"]
Features --> Utils["src/utils/*"]
Utils --> Storage["Supabase Storage"]
Features --> ChatUI["src/components/Chat.jsx"]
ChatUI --> ChatAPI["src/utils/chatApi.js"]
```

**Diagram sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Core Components
- Supabase client: Centralized client configuration for all data operations.
- Student shell and scope: Manages session lifecycle, validates tokens, exposes student and settings via context, and handles sign-out and disabled states.
- Resource Kit factory: Produces consistent read-only pages for any table with configurable layouts (table or cards), filtering by class and optionally by student name normalization.
- Feature pages: Implement domain-specific views (assignments, announcements, attendance, home, result check) with local state for loading, errors, and empty states.
- Chat system: Polling-based real-time-like messaging with conversation and message APIs, file uploads, and optimistic UI updates on send/edit/delete.

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentAnnouncements.jsx:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

## Architecture Overview
Data moves from Supabase tables into React components through a layered approach:
- Authentication and scope resolution happen once at shell entry, persisting a lightweight session in localStorage and re-validating on load.
- Feature pages fetch data directly from Supabase using the shared client, applying filters based on the current student’s class and other criteria.
- The Resource Kit factory standardizes data fetching and rendering for read-only resource pages, reducing duplication across features like assignments and notes.
- Chat uses polling intervals to simulate real-time updates without server push subscriptions.

```mermaid
sequenceDiagram
participant User as "User"
participant Layout as "StudentGroupLayout"
participant Shell as "StudentShell"
participant Scope as "studentScope"
participant Page as "Feature Page"
participant SB as "Supabase Client"
User->>Layout : Navigate to /home
Layout->>Shell : Render with children
Shell->>Scope : fetchStudentScope()
Scope->>SB : Query jmis_student + jmis_settings
SB-->>Scope : { student, settings }
Scope-->>Shell : scope object
Shell->>Page : Provide StudentContext
Page->>SB : Fetch feature data (e.g., assignments)
SB-->>Page : Rows
Page-->>User : Render UI with loading/error/empty states
```

**Diagram sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Student Shell and Session Scope
- Resolves and caches the signed-in student and settings via localStorage-backed session.
- Validates token against the database on each load; clears session and redirects if invalid.
- Exposes student and settings through context for all child pages.
- Handles disabled/blocked states and provides retry mechanisms.

```mermaid
flowchart TD
Start(["Shell mount"]) --> CheckSession{"Stored session exists?"}
CheckSession --> |No| Redirect["Redirect to /login"]
CheckSession --> |Yes| Resolve["fetchStudentScope()"]
Resolve --> Valid{"Valid student + settings?"}
Valid --> |No| Clear["Clear session + toast + redirect"]
Valid --> |Yes| Ready["Set phase=ready + provide context"]
Ready --> End(["Render pages"])
```

**Diagram sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### Resource Kit Factory Pattern
- Provides a reusable factory to generate read-only pages for any Supabase table.
- Filters rows by student class; optionally filters by normalized student name for personal records.
- Supports two layouts:
  - Table mode: columns defined with key, label, and optional render function.
  - Cards mode: card functions for title, meta, body, and optional file link.
- Centralizes loading, error, and empty states with consistent styling.

```mermaid
classDiagram
class StudentResourceKit {
+makeStudentResourcePage(config)
+norm(v) string
+fmtDate(d) string
+fmtDateTime(d) string
}
class Config {
+string table
+string title
+icon icon
+boolean personal
+array columns
+string layout
+object card
}
StudentResourceKit --> Config : "consumes"
```

**Diagram sources**
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

**Section sources**
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentNotes.jsx:1-20](file://src/pages_components/StudentNotes.jsx#L1-L20)

### Assignments Page (Cards Layout)
- Uses the Resource Kit factory to display assignments for the student’s class.
- Renders card title, subject/type/due date metadata, instructions, and optional attachment link.
- Leverages shared formatting helpers for dates.

**Section sources**
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

### Announcements Page (Custom Fetch)
- Fetches announcements addressed to all students, public, or the student’s class.
- Orders pinned items first, then by creation time.
- Displays loading, error, and empty states consistently.

**Section sources**
- [StudentAnnouncements.jsx:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)

### Attendance Page (Personal Filter)
- Fetches attendance records for the student’s class and filters to the current student using normalized name comparison.
- Shows today’s status and historical sign-in/sign-out times.
- Presents badges for present/late/no show statuses.

**Section sources**
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

### Home Dashboard (Parallel Fetches)
- Loads announcements, upcoming assignments, and attendance snapshot concurrently using Promise.all.
- Computes days present and today’s sign-in status.
- Provides quick links to key sections.

**Section sources**
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

### Chat System (Polling-Based Real-Time)
- Lists conversations and messages via chatApi.
- Polls conversation list every 10 seconds and active thread messages every 5 seconds to simulate real-time updates.
- Optimistic updates:
  - On send: clears input and refreshes messages/conversations after successful server response.
  - On edit/delete: updates local message list immediately before server confirmation, rolling back via toast on failure.
- File attachments are uploaded to storage with size limits and displayed inline for images.

```mermaid
sequenceDiagram
participant UI as "Chat.jsx"
participant API as "chatApi.js"
participant SB as "Supabase Client"
participant Store as "Supabase Storage"
UI->>API : listConversations(filter)
API->>SB : SELECT conversations
SB-->>API : conversations
API-->>UI : setConvs()
UI->>API : getMessages(convId)
API->>SB : SELECT messages
SB-->>API : messages
API-->>UI : setMsgs()
Note over UI : Poll intervals refresh lists/messages
UI->>API : sendMessage({conversationId, me, body, attachment})
API->>SB : INSERT message
SB-->>API : inserted message
API->>SB : UPDATE conversation updated_at
SB-->>API : ok
API-->>UI : return message
UI->>UI : optimistic update + reload lists
```

**Diagram sources**
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)

### Photo Resolution Utility
- Converts stored passport filenames to public URLs using Supabase storage.
- Handles both bare filenames and full URLs for backward compatibility.

**Section sources**
- [photo.js:1-17](file://src/utils/photo.js#L1-L17)

## Dependency Analysis
- All data operations go through a single Supabase client instance, ensuring consistent configuration and environment usage.
- StudentShell depends on studentScope for session management and validation.
- Feature pages depend on StudentContext for student identity and settings.
- Resource Kit depends on Supabase client and normalizes names for accurate personal filtering.
- Chat UI depends on chatApi for conversation/message operations and storage for attachments.

```mermaid
graph LR
Client["supabaseClient.js"] --> Shell["StudentShell.jsx"]
Client --> Scope["studentScope.js"]
Client --> ResourceKit["StudentResourceKit.jsx"]
Client --> Announcements["StudentAnnouncements.jsx"]
Client --> Attendance["StudentAttendance.jsx"]
Client --> Home["StudentHome.jsx"]
Client --> ChatAPI["chatApi.js"]
ChatAPI --> ChatUI["Chat.jsx"]
Scope --> Shell
Shell --> Pages["Feature Pages"]
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentAnnouncements.jsx:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)

## Performance Considerations
- Parallel fetching: Use concurrent queries where appropriate (e.g., dashboard loads announcements, assignments, and attendance together).
- Pagination and limits: Apply reasonable limits to reduce payload sizes (e.g., recent announcements, limited assignment history).
- Polling intervals: Keep polling intervals conservative to avoid excessive requests (e.g., 5–10 seconds for chat).
- Normalization: Use normalized comparisons for robust matching across inconsistent data formats.
- Caching strategy: Lightweight client-side caching via component state; no global cache layer is implemented. For repeated reads, consider memoization or deduplication at the utility level.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Invalid or expired session: The shell clears the session and redirects to login when token validation fails; users see a toast and are prompted to sign in again.
- Network or DB errors: Feature pages catch errors and display user-friendly messages; some dashboards treat failures as best-effort to preserve partial content.
- Disabled portal access: If a student’s portal status is blocked or suspended, the shell shows a locked screen with an option to sign out.
- Chat issues: Upload size limits enforced; errors during upload or send surface via toast; editing/deleting messages updates UI optimistically and rolls back on failure.

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentAnnouncements.jsx:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

## Conclusion
The Student Portal implements a clear separation of concerns:
- Shell and scope manage authentication and shared context.
- Feature pages fetch data directly from Supabase with consistent loading, error, and empty states.
- The Resource Kit factory standardizes read-only resource pages across multiple academic domains.
- Chat simulates real-time updates via polling and applies optimistic UI updates for a responsive experience.
This architecture keeps data flow predictable, maintainable, and scalable while providing a smooth user experience across the portal’s features.

[No sources needed since this section summarizes without analyzing specific files]