# Database Integration

<cite>
**Referenced Files in This Document**
- [supabaseClient.js](file://src/supabaseClient.js)
- [chatApi.js](file://src/utils/chatApi.js)
- [StudentProfile.jsx](file://src/pages_components/StudentProfile.jsx)
- [StudentAttendance.jsx](file://src/pages_components/StudentAttendance.jsx)
- [StudentAnnouncements.jsx](file://src/pages_components/StudentAnnouncements.jsx)
- [StudentAssignments.jsx](file://src/pages_components/StudentAssignments.jsx)
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [StudentResultCheck.jsx](file://src/pages_components/StudentResultCheck.jsx)
- [auditLog.js](file://src/api/auditLog.js)
- [authUtils.js](file://src/utils/authUtils.js)
- [package.json](file://package.json)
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
This document describes the Supabase database integration for the student portal. It focuses on the data model entities used by the application (students, assignments, attendance records, messages, and profile-related data), client configuration, connection behavior, error handling, data access patterns, validation rules, transactional considerations, caching and offline support, synchronization, and security/access control as implemented or implied by the codebase.

Where schema definitions are not present in this repository, they are referenced from external SQL files mentioned in the code comments.

## Project Structure
The student portal is a Next.js application that uses the Supabase JavaScript client to interact with a shared Supabase project. Data access is performed directly from React components and small utility modules:

- Client initialization and environment-based configuration live in a single module.
- Chat operations are encapsulated in a dedicated API layer.
- Feature pages read and write specific tables through Supabase queries.
- Audit logging is fire-and-forget and does not block user flows.
- Role helpers query multiple auth tables to determine permissions.

```mermaid
graph TB
subgraph "Next.js App"
UI["Pages & Components"]
Utils["Utilities"]
end
subgraph "Supabase"
DB["PostgreSQL Tables"]
Storage["Storage Buckets"]
end
Client["Supabase Client<br/>createClient()"]
UI --> Client
Utils --> Client
Client --> DB
Client --> Storage
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [chatApi.js:11-15](file://src/utils/chatApi.js#L11-L15)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [package.json:11-12](file://package.json#L11-L12)

## Core Components
- Supabase client configuration: The client is created using environment variables for URL and anon key. There is no explicit connection pooling configuration; the SDK manages connections internally.
- Chat data layer: Encapsulates conversation and message operations, attachment upload, and contact discovery against chat-specific tables.
- Student-facing feature pages: Read announcements, assignments, attendance, results, and settings; update profile fields; and perform token-gated result lookups.
- Audit logging: Fire-and-forget inserts into an audit table, excluding developer accounts.
- Auth role helpers: Query multiple auth tables to compute roles and permission checks.

Key responsibilities:
- Data access: Direct Supabase queries from components and utilities.
- Validation: Client-side input validation before sending requests.
- Error handling: Propagate errors to UI, show toast notifications, and avoid blocking UX with non-critical operations like auditing.

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)

## Architecture Overview
The application follows a thin-client architecture where React components call Supabase directly. A small utility layer centralizes complex operations such as chat conversations and attachments.

```mermaid
sequenceDiagram
participant Page as "Student Page"
participant Utils as "Chat API Layer"
participant Client as "Supabase Client"
participant DB as "Supabase Database"
participant Store as "Supabase Storage"
Page->>Utils : openConversation(...)
Utils->>Client : from("jmis_chat_conversations").select(...)
Client-->>Utils : { data, error }
alt Not found
Utils->>Client : insert({ pair_key, ... })
Client->>DB : INSERT row
DB-->>Client : inserted row
Client-->>Utils : { data, error }
else Found
Utils-->>Page : existing conversation
end
Page->>Utils : sendMessage(...)
Utils->>Client : storage.upload(...)
Client->>Store : PUT file
Store-->>Client : publicUrl
Utils->>Client : from("jmis_chat_messages").insert(...)
Client->>DB : INSERT message
DB-->>Client : { data, error }
Utils->>Client : update conversation updated_at
Client->>DB : UPDATE row
Utils-->>Page : message + updatedAt
```

**Diagram sources**
- [chatApi.js:29-53](file://src/utils/chatApi.js#L29-L53)
- [chatApi.js:78-96](file://src/utils/chatApi.js#L78-L96)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

## Detailed Component Analysis

### Supabase Client Configuration
- Creates a client using environment variables for URL and anon key.
- No custom connection pooling options are configured; the SDK’s default behavior applies.
- Errors from network or authorization failures propagate to callers.

```mermaid
flowchart TD
Start(["App bootstrap"]) --> LoadEnv["Load NEXT_PUBLIC_SUPABASE_URL<br/>and NEXT_PUBLIC_SUPABASE_ANON_KEY"]
LoadEnv --> CreateClient["createClient(url, anonKey)"]
CreateClient --> Exported["Export supabase instance"]
Exported --> End(["Ready for queries"])
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [package.json:11-12](file://package.json#L11-L12)

### Students and Profile Data
- Student identity and immutable fields (name, class, token) are loaded from the student context and used to scope queries.
- Profile updates modify mutable contact fields (sex, email, parentcontact, address) for the current student record.
- Immutable fields are enforced at the UI level; server-side constraints are expected to be defined in the database schema.

Data model implications:
- Table: jmis_student
- Primary key: id (used to scope updates)
- Mutable fields: sex, email, parentcontact, address
- Immutable fields: name, class, token (managed by school)

Access pattern:
- Read: Select full student record to populate context.
- Update: Update only allowed fields by id.

Validation and business logic:
- UI prevents editing immutable fields.
- Audit log records successful profile updates.

Security:
- Row-level security should restrict updates to the authenticated student’s own row.

**Section sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [StudentProfile.jsx:65-68](file://src/pages_components/StudentProfile.jsx#L65-L68)
- [StudentProfile.jsx:100-119](file://src/pages_components/StudentProfile.jsx#L100-L119)

### Attendance Records
- Reads attendance rows filtered by the student’s class and orders by date descending.
- Client-side filtering selects only the signed-in student’s entries by normalizing names.

Data model implications:
- Table: jmis_attendance
- Columns used: date, check_in_time, check_out_time, status, class, student_name

Query characteristics:
- Read-only view for students.
- Limits to one year of history.

Optimization notes:
- Indexes on class and date would improve performance.
- Avoid selecting unnecessary columns if possible.

**Section sources**
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [StudentResourceKit.jsx:14-16](file://src/pages_components/StudentResourceKit.jsx#L14-L16)

### Assignments
- Uses a generic resource page factory to render assignment cards.
- Filters by class and sorts by creation time.

Data model implications:
- Table: jmis_assignments
- Columns used: title, subject, assignment_type, due_date, instructions, attachment_url, class, created_at

Business rules:
- Display due dates and optional assignment type metadata.
- Optional attachment link rendering.

**Section sources**
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

### Announcements
- Loads announcements scoped to all students, public, or the student’s class using an OR filter.
- Sorts by pinned then by creation time.

Data model implications:
- Table: jmis_announcements
- Columns used: title, body, created_at, audience, pinned

Constraints and filters:
- Audience field controls visibility.
- Pinned flag prioritizes important items.

**Section sources**
- [StudentAnnouncements.jsx:22-29](file://src/pages_components/StudentAnnouncements.jsx#L22-L29)

### Results and Settings
- Result checking requires a student name and access token.
- If the primary result table returns no match, it falls back to an archived history table.
- Settings are fetched to enforce result lock and availability start date.

Data model implications:
- Tables: jmis_result, jmis_result_history, jmis_settings
- Columns used: studentName, token, archived_at, resultLock, checkResult

Flow:
- Validate inputs.
- Try active result lookup.
- Fallback to archived result if needed.
- Optionally fetch passport image via jmis_student.
- Persist selected result and passport data to localStorage for printing.

Error handling:
- Distinguishes “not found” vs other errors.
- Shows informative toasts for locked or early periods.

**Section sources**
- [StudentResultCheck.jsx:52-120](file://src/pages_components/StudentResultCheck.jsx#L52-L120)
- [StudentResultCheck.jsx:64-93](file://src/pages_components/StudentResultCheck.jsx#L64-L93)
- [StudentResultCheck.jsx:96-113](file://src/pages_components/StudentResultCheck.jsx#L96-L113)

### Messages and Conversations (Chat)
- Conversations are keyed by a deterministic pair key combining student ID, school side type, and optional teacher staff ID.
- Messages include sender metadata, optional reply-to, and optional attachments stored in Supabase Storage.
- Contact discovery prefers class_teacher assignments, falling back to class_assigned staff.

Data model implications:
- Tables: jmis_chat_conversations, jmis_chat_messages, jmis_staff_assignments, jmis_staff
- Columns used:
  - Conversations: pair_key, student_id, student_name, student_class, school_type, teacher_staff_id, school_label, updated_at
  - Messages: conversation_id, sender_side, sender_key, sender_name, body, reply_to_id, attachment_url, attachment_name, attachment_mime, attachment_size, deleted, edited_at, created_at
  - Staff: id, name, class_assigned

Operations:
- Open conversation: Upsert-like behavior with concurrency-safe refetch.
- List conversations: Filter by student or teacher/admin scope.
- Get messages: Ordered by creation time with limit.
- Send message: Insert message and update conversation timestamp.
- Edit/delete message: Soft delete and edit with timestamps.
- Upload attachment: Enforce size limit, generate path, store in bucket, return public URL.

Real-time considerations:
- The code does not implement real-time subscriptions; clients poll or rely on UI refresh. Real-time can be added by subscribing to changes on jmis_chat_messages and jmis_chat_conversations.

```mermaid
classDiagram
class Conversation {
+string id
+string pair_key
+string student_id
+string student_name
+string student_class
+string school_type
+string teacher_staff_id
+string school_label
+datetime updated_at
}
class Message {
+string id
+string conversation_id
+string sender_side
+string sender_key
+string sender_name
+string body
+string reply_to_id
+string attachment_url
+string attachment_name
+string attachment_mime
+number attachment_size
+boolean deleted
+datetime edited_at
+datetime created_at
}
class StaffAssignment {
+string staff_id
+string assignment_type
+string class
}
class Staff {
+string id
+string name
+string class_assigned
}
Conversation "1" --> "*" Message : "has many"
StaffAssignment "1" --> "1" Staff : "references"
```

**Diagram sources**
- [chatApi.js:29-53](file://src/utils/chatApi.js#L29-L53)
- [chatApi.js:68-96](file://src/utils/chatApi.js#L68-L96)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

**Section sources**
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

### Audit Logging
- Inserts into jmis_auditlogs without blocking UI paths.
- Excludes developer emails and unknown users.
- Logs action details including target table and record id.

Behavior:
- Fire-and-forget: Errors are logged but do not throw.
- Defensive try/catch around the entire operation.

**Section sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [StudentProfile.jsx:60-61](file://src/pages_components/StudentProfile.jsx#L60-L61)

### Authentication and Roles
- Role helpers query multiple auth tables to assemble role sets.
- Developer fallback list ensures dev accounts are recognized even if the devauth table is missing.
- Permission functions provide fine-grained checks for attendance-taking and management.

Tables referenced:
- jmis_userauth, jmis_teacherauth, devauth, jmis_secretaryauth

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Dependency Analysis
The following diagram shows how components depend on the Supabase client and which tables they access.

```mermaid
graph LR
Client["supabaseClient.js"] --> Profile["StudentProfile.jsx"]
Client --> Attendance["StudentAttendance.jsx"]
Client --> Announcements["StudentAnnouncements.jsx"]
Client --> Assignments["StudentAssignments.jsx"]
Client --> ResourceKit["StudentResourceKit.jsx"]
Client --> Home["StudentHome.jsx"]
Client --> ResultCheck["StudentResultCheck.jsx"]
Client --> ChatAPI["chatApi.js"]
ChatAPI --> DBConversations["jmis_chat_conversations"]
ChatAPI --> DBMessages["jmis_chat_messages"]
ChatAPI --> DBStaffAsgn["jmis_staff_assignments"]
ChatAPI --> DBStaff["jmis_staff"]
Profile --> DBStudent["jmis_student"]
Attendance --> DBAttendance["jmis_attendance"]
Announcements --> DBAnnouncements["jmis_announcements"]
Assignments --> DBAssignments["jmis_assignments"]
Home --> DBAnnouncements
Home --> DBAssignments
Home --> DBAttendance
ResultCheck --> DBResults["jmis_result"]
ResultCheck --> DBHistory["jmis_result_history"]
ResultCheck --> DBSettings["jmis_settings"]
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [chatApi.js:31-45](file://src/utils/chatApi.js#L31-L45)
- [chatApi.js:68-96](file://src/utils/chatApi.js#L68-L96)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)
- [StudentProfile.jsx:54-57](file://src/pages_components/StudentProfile.jsx#L54-L57)
- [StudentAttendance.jsx:23-28](file://src/pages_components/StudentAttendance.jsx#L23-L28)
- [StudentAnnouncements.jsx:23-29](file://src/pages_components/StudentAnnouncements.jsx#L23-L29)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentHome.jsx:40-44](file://src/pages_components/StudentHome.jsx#L40-L44)
- [StudentResultCheck.jsx:64-93](file://src/pages_components/StudentResultCheck.jsx#L64-L93)

**Section sources**
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [StudentAnnouncements.jsx:22-29](file://src/pages_components/StudentAnnouncements.jsx#L22-L29)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentHome.jsx:40-44](file://src/pages_components/StudentHome.jsx#L40-L44)
- [StudentResultCheck.jsx:64-93](file://src/pages_components/StudentResultCheck.jsx#L64-L93)

## Performance Considerations
- Query scoping: All reads are scoped by class or student identifiers to reduce payload sizes.
- Pagination and limits: Lists use reasonable limits (e.g., 200 conversations, 500 messages, 365 days of attendance).
- Field selection: Where possible, select only required columns to minimize bandwidth.
- Sorting and ordering: Use order clauses on indexed columns (e.g., created_at, updated_at, date).
- Caching:
  - Browser localStorage is used to persist result and passport data for printing.
  - No in-memory cache layer is implemented beyond React state.
- Offline support:
  - No offline-first strategy is implemented; the app expects connectivity.
  - For chat, consider local queuing and background sync if offline support is required.
- Optimization opportunities:
  - Add indexes on frequently filtered columns (class, student_id, conversation_id, date).
  - Use real-time subscriptions for chat to avoid polling.
  - Preload common resources (settings, announcements) during shell initialization.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and strategies:
- Missing or invalid credentials for result checking:
  - The flow tries active results first, then falls back to archived results.
  - Clear error messages guide users when credentials are invalid or results are locked.
- Network or authorization errors:
  - Errors from Supabase are caught and surfaced via toast notifications.
  - Non-critical operations (audit logs) swallow errors to avoid breaking UX.
- Attachment upload failures:
  - Size limit enforced client-side; server-side policies should also validate MIME types and sizes.
- Concurrency in conversation creation:
  - If two tabs attempt to create the same conversation, the implementation refetches instead of failing.

Operational tips:
- Verify environment variables for Supabase URL and anon key.
- Ensure storage bucket permissions allow uploads and public URLs.
- Confirm RLS policies allow students to read their own data and update only permitted fields.

**Section sources**
- [StudentResultCheck.jsx:64-93](file://src/pages_components/StudentResultCheck.jsx#L64-L93)
- [auditLog.js:21-41](file://src/api/auditLog.js#L21-L41)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [chatApi.js:46-53](file://src/utils/chatApi.js#L46-L53)

## Conclusion
The student portal integrates with Supabase through a straightforward client setup and direct data access patterns. The chat subsystem introduces structured conversation and message entities with attachment storage. Student-facing features emphasize scoped reads, client-side validation, and clear error messaging. To strengthen the system:
- Define and enforce RLS policies for all tables.
- Add indexes for high-cardinality filters.
- Implement real-time subscriptions for chat.
- Introduce a caching layer and offline queueing where appropriate.
- Centralize error handling and telemetry for better observability.

[No sources needed since this section summarizes without analyzing specific files]