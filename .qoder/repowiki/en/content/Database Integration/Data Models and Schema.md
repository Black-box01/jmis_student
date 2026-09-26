# Data Models and Schema

<cite>
**Referenced Files in This Document**
- [supabaseClient.js](file://src/supabaseClient.js)
- [studentScope.js](file://src/utils/studentScope.js)
- [StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [StudentProfile.jsx](file://src/pages_components/StudentProfile.jsx)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [StudentAssignments.jsx](file://src/pages_components/StudentAssignments.jsx)
- [StudentAttendance.jsx](file://src/pages_components/StudentAttendance.jsx)
- [chatApi.js](file://src/utils/chatApi.js)
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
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
This document describes the data models used by the student portal to support academic management and communication features. It focuses on:
- Student profiles (identity, class, token, contact fields)
- Assignments (title, subject, due date, status-like metadata)
- Attendance (date, check-in/out times, status)
- Messages and conversations for chat (content, sender identity, timestamps, conversation relationships)

The models are consumed via Supabase queries from the Next.js frontend. The client connects using environment variables and performs read-only or write operations against tables such as jmis_student, jmis_assignments, jmis_attendance, jmis_chat_conversations, and jmis_chat_messages.

## Project Structure
The student portal is a Next.js application that reads and writes data through Supabase. Key areas relevant to data modeling:
- Authentication/session resolution uses jmis_student
- Dashboard and feature pages query jmis_announcements, jmis_assignments, jmis_attendance
- Chat system uses jmis_chat_conversations and jmis_chat_messages with storage attachments

```mermaid
graph TB
subgraph "Frontend"
A["Next.js Pages<br/>StudentHome / StudentAssignments / StudentAttendance"]
B["Chat UI<br/>StudentChat + Chat"]
end
subgraph "Data Layer"
C["Supabase Client<br/>supabaseClient.js"]
end
subgraph "Database Tables"
T1["jmis_student"]
T2["jmis_assignments"]
T3["jmis_attendance"]
T4["jmis_chat_conversations"]
T5["jmis_chat_messages"]
end
A --> C
B --> C
C --> T1
C --> T2
C --> T3
C --> T4
C --> T5
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentHome.jsx:39-45](file://src/pages_components/StudentHome.jsx#L39-L45)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [chatApi.js:29-96](file://src/utils/chatApi.js#L29-L96)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
This section summarizes the core entities and how they are used by the portal.

- Student profile
  - Purpose: Identity and access control for students; includes name, class, token, and contact fields.
  - Used by: Login flow, session validation, profile view, and filtering resources by class.
  - Key fields observed: id, name, class, sex, token, parentcontact, passport, email, address, user_id, auth_user_id, portal_status, first_login.

- Assignments
  - Purpose: Academic tasks assigned to classes; supports viewing titles, subjects, due dates, instructions, and optional attachments.
  - Used by: Assignments page and dashboard summary.
  - Key fields observed: id, title, subject, assignment_type, due_date, instructions, attachment_url, class, created_at.

- Attendance
  - Purpose: Gate sign-in/sign-out records per day for students in a class.
  - Used by: Attendance history and dashboard snapshot.
  - Key fields observed: date, check_in_time, check_out_time, status, student_name, class.

- Conversations and Messages (Chat)
  - Purpose: Two-party threads between a student/parent and school-side participants (admin office or class teacher).
  - Used by: Chat UI to list conversations, send/edit/delete messages, and attach files.
  - Conversation key fields observed: id, pair_key, student_id, student_name, student_class, school_type, teacher_staff_id, school_label, updated_at.
  - Message key fields observed: id, conversation_id, sender_side, sender_key, sender_name, body, reply_to_id, attachment_url, attachment_name, attachment_mime, attachment_size, created_at, edited_at, deleted.

**Section sources**
- [studentScope.js:12-13](file://src/utils/studentScope.js#L12-L13)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [StudentProfile.jsx:18-20](file://src/pages_components/StudentProfile.jsx#L18-L20)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [chatApi.js:29-96](file://src/utils/chatApi.js#L29-L96)

## Architecture Overview
The student portal authenticates students using a result token and full name, resolves their profile from jmis_student, and then queries feature-specific tables scoped by class. The chat subsystem manages conversations and messages across shared tables.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "StudentLogin.jsx"
participant S as "studentScope.js"
participant DB as "Supabase"
participant P as "StudentProfile.jsx"
participant H as "StudentHome.jsx"
participant A as "StudentAssignments.jsx"
participant AT as "StudentAttendance.jsx"
U->>L : Enter name + token
L->>S : authenticateStudent(name, token)
S->>DB : SELECT from jmis_student WHERE token AND name
DB-->>S : Student record
S-->>L : Student object
L->>P : Render profile (immutable fields)
L->>H : Load announcements, assignments, attendance
H->>DB : Query jmis_announcements, jmis_assignments, jmis_attendance
DB-->>H : Data
L->>A : Load assignments for class
A->>DB : Query jmis_assignments
DB-->>A : Data
L->>AT : Load attendance for class
AT->>DB : Query jmis_attendance
DB-->>AT : Data
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [StudentHome.jsx:39-45](file://src/pages_components/StudentHome.jsx#L39-L45)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)

## Detailed Component Analysis

### Student Profile Model
- Entity: jmis_student
- Primary key: id
- Important fields:
  - name: Full name used for login matching
  - class: Class grouping for scoping announcements, assignments, attendance
  - token: Access token used for authentication
  - Contact fields: email, parentcontact, address
  - Other: sex, passport, user_id, auth_user_id, portal_status, first_login
- Validation rules observed:
  - Login requires non-empty name and token
  - Session re-validation checks both id and token on load
- Business logic support:
  - Ensures only authorized students can access their data
  - Enables class-scoped resource views

```mermaid
flowchart TD
Start(["Sign In"]) --> Validate["Validate name and token"]
Validate --> Query["Query jmis_student by token and name"]
Query --> Found{"Record found?"}
Found -- No --> Error["Show error message"]
Found -- Yes --> Session["Create local session {id, token}"]
Session --> Redirect["Redirect to portal home"]
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)

**Section sources**
- [studentScope.js:12-13](file://src/utils/studentScope.js#L12-L13)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [StudentProfile.jsx:18-20](file://src/pages_components/StudentProfile.jsx#L18-L20)

### Assignments Model
- Entity: jmis_assignments
- Primary key: id
- Important fields:
  - title: Assignment title
  - subject: Subject area
  - assignment_type: Type label (e.g., assignment or other types)
  - due_date: Due date used for sorting and “due soon” filters
  - instructions: Body content shown to students
  - attachment_url: Optional file link
  - class: Scoping field to show only class-relevant items
  - created_at: Ordering timestamp
- Validation rules observed:
  - Displayed only when class matches the logged-in student’s class
  - Due-date filtering applied on the dashboard for upcoming items
- Business logic support:
  - Supports card-based display with meta info (subject, type, due date)
  - Enables attachment downloads

```mermaid
classDiagram
class JmisAssignments {
+id
+title
+subject
+assignment_type
+due_date
+instructions
+attachment_url
+class
+created_at
}
```

**Diagram sources**
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentHome.jsx:42-43](file://src/pages_components/StudentHome.jsx#L42-L43)

**Section sources**
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentHome.jsx:42-43](file://src/pages_components/StudentHome.jsx#L42-L43)

### Attendance Model
- Entity: jmis_attendance
- Important fields:
  - date: Day of attendance
  - check_in_time: Sign-in timestamp
  - check_out_time: Sign-out timestamp
  - status: Present/late/absent indicators
  - student_name: Name used to filter personal records
  - class: Scoping field for class-wide queries
- Validation rules observed:
  - Reads limited to last 365 days
  - Personal filtering normalizes names before comparison
  - Status inferred if missing based on presence of check_in_time
- Business logic support:
  - Shows daily history and current in-school state
  - Aggregates present-day counts for dashboard

```mermaid
flowchart TD
Load["Load attendance for class"] --> Filter["Filter rows by student_name normalization"]
Filter --> TodayCheck{"Today has check_in_time?"}
TodayCheck -- Yes --> InSchool["Mark as currently in school"]
TodayCheck -- No --> NotInSchool["Not currently in school"]
Filter --> Count["Count days with check_in_time"]
Count --> PresentDays["Display present days"]
```

**Diagram sources**
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [StudentAttendance.jsx:42-43](file://src/pages_components/StudentAttendance.jsx#L42-L43)

**Section sources**
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [StudentAttendance.jsx:42-43](file://src/pages_components/StudentAttendance.jsx#L42-L43)

### Chat System: Conversations and Messages
- Entities:
  - jmis_chat_conversations: Threads linking a student to a school-side participant
  - jmis_chat_messages: Individual messages within a conversation
- Conversation fields:
  - id, pair_key, student_id, student_name, student_class, school_type, teacher_staff_id, school_label, updated_at
- Message fields:
  - id, conversation_id, sender_side, sender_key, sender_name, body, reply_to_id, attachment_url, attachment_name, attachment_mime, attachment_size, created_at, edited_at, deleted
- Relationships:
  - Messages belong to a conversation via conversation_id
  - Conversations identify the student and school-side participant
- Validation rules observed:
  - Attachment size limit enforced client-side (2 MB)
  - Soft delete by marking deleted and clearing sensitive fields
  - Edit updates body and edited_at
- Business logic support:
  - Lists conversations scoped by student or teacher
  - Sends messages and updates conversation timestamp
  - Discovers class teachers for messaging

```mermaid
erDiagram
JMIS_CHAT_CONVERSATIONS {
uuid id PK
string pair_key UK
string student_id
string student_name
string student_class
string school_type
string teacher_staff_id
string school_label
datetime updated_at
}
JMIS_CHAT_MESSAGES {
uuid id PK
uuid conversation_id FK
string sender_side
string sender_key
string sender_name
text body
uuid reply_to_id
string attachment_url
string attachment_name
string attachment_mime
int attachment_size
datetime created_at
datetime edited_at
boolean deleted
}
JMIS_CHAT_CONVERSATIONS ||--o{ JMIS_CHAT_MESSAGES : "has many"
```

**Diagram sources**
- [chatApi.js:29-96](file://src/utils/chatApi.js#L29-L96)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

**Section sources**
- [chatApi.js:29-96](file://src/utils/chatApi.js#L29-L96)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)
- [StudentChat.jsx:15-47](file://src/components/StudentChat.jsx#L15-L47)

## Dependency Analysis
- Frontend components depend on Supabase client to query and mutate data
- Authentication depends on jmis_student for identity verification
- Feature pages depend on class-scoped tables (announcements, assignments, attendance)
- Chat depends on conversation/message tables and storage for attachments

```mermaid
graph LR
SL["StudentLogin.jsx"] --> SS["studentScope.js"]
SS --> DB1["jmis_student"]
SH["StudentHome.jsx"] --> DB2["jmis_announcements"]
SH --> DB3["jmis_assignments"]
SH --> DB4["jmis_attendance"]
SA["StudentAssignments.jsx"] --> DB3
SAT["StudentAttendance.jsx"] --> DB4
SC["StudentChat.jsx"] --> CA["chatApi.js"]
CA --> DB5["jmis_chat_conversations"]
CA --> DB6["jmis_chat_messages"]
```

**Diagram sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [StudentHome.jsx:39-45](file://src/pages_components/StudentHome.jsx#L39-L45)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [chatApi.js:29-96](file://src/utils/chatApi.js#L29-L96)

**Section sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [StudentHome.jsx:39-45](file://src/pages_components/StudentHome.jsx#L39-L45)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [chatApi.js:29-96](file://src/utils/chatApi.js#L29-L96)

## Performance Considerations
- Use class-scoped queries to minimize data volume
- Limit result sets (e.g., attendance last 365 days, messages up to 500)
- Normalize class and name comparisons to avoid mismatches
- Batch independent queries where possible (e.g., dashboard loads)
- Avoid unnecessary re-fetches by caching results in component state

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication failures
  - Ensure name exactly matches registered name and token is correct
  - Check network connectivity and Supabase environment variables
- Missing data
  - Verify class matches the logged-in student’s class
  - Confirm table permissions and RLS policies on Supabase
- Chat issues
  - Attachment size must be under 2 MB
  - Soft-deleted messages will have empty body and cleared attachments

**Section sources**
- [StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

## Conclusion
The student portal’s data model centers around a secure student identity (token-based), class-scoped academic records (assignments, attendance), and a robust chat system for communication. Queries are scoped to ensure privacy and relevance, while validations and limits protect performance and integrity. These models collectively enable a cohesive academic management experience for students.

[No sources needed since this section summarizes without analyzing specific files]