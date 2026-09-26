# Communication Platform

<cite>
**Referenced Files in This Document**
- [announcements page](file://app/(student)/announcements/page.jsx)
- [chat page](file://app/(student)/chat/page.jsx)
- [StudentAnnouncements component](file://src/pages_components/StudentAnnouncements.jsx)
- [Chat component](file://src/components/Chat.jsx)
- [StudentChat component](file://src/components/StudentChat.jsx)
- [chatApi utility](file://src/utils/chatApi.js)
- [Supabase client](file://src/supabaseClient.js)
- [Chat styles](file://src/styles/Chat.css)
- [StudentShell context](file://src/components/StudentShell.jsx)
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
This document explains the communication platform’s two core features:
- Announcements: class-specific and school-wide notifications with pinned important messages.
- Real-time chat: a messaging system for students to communicate with teachers and the school office, including file attachments, reply chains, edit/delete actions, and conversation management.

The implementation uses Supabase for data persistence and storage. The chat UI is built as a reusable Chat component configured differently per portal; StudentChat configures it for student users. Announcements are fetched from a dedicated table and filtered by audience.

## Project Structure
The communication features are exposed through Next.js routes that render React components:
- Announcements route renders the StudentAnnouncements component.
- Chat route renders the StudentChat component, which composes the shared Chat component.

```mermaid
graph TB
A["app/(student)/announcements/page.jsx"] --> B["src/pages_components/StudentAnnouncements.jsx"]
C["app/(student)/chat/page.jsx"] --> D["src/components/StudentChat.jsx"]
D --> E["src/components/Chat.jsx"]
E --> F["src/utils/chatApi.js"]
F --> G["src/supabaseClient.js"]
```

**Diagram sources**
- [announcements page:1-8](file://app/(student)/announcements/page.jsx#L1-L8)
- [chat page:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentAnnouncements component:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)
- [StudentChat component:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat component:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi utility:1-153](file://src/utils/chatApi.js#L1-L153)
- [Supabase client:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [announcements page:1-8](file://app/(student)/announcements/page.jsx#L1-L8)
- [chat page:1-8](file://app/(student)/chat/page.jsx#L1-L8)

## Core Components
- StudentAnnouncements: Loads announcements scoped to the current student’s class or school-wide, supports pinning, and displays errors gracefully.
- StudentChat: Provides student identity and contact discovery (school office + class teachers), then delegates rendering to Chat.
- Chat: Shared UI for conversation list, thread view, message composer, attachment handling, reply quoting, edit/delete, and search.
- chatApi: Encapsulates all Supabase operations for conversations, messages, attachments, and teacher discovery.
- Supabase client: Initializes the Supabase SDK using environment variables.

Key responsibilities:
- Data fetching and filtering for announcements.
- Conversation lifecycle: open, list, send, edit, delete.
- File upload to Supabase Storage with size limits and public URL generation.
- Contact discovery for class teachers and fallbacks.

**Section sources**
- [StudentAnnouncements component:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)
- [StudentChat component:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat component:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi utility:1-153](file://src/utils/chatApi.js#L1-L153)
- [Supabase client:1-7](file://src/supabaseClient.js#L1-L7)

## Architecture Overview
The communication platform follows a layered architecture:
- Presentation layer: Next.js pages render React components.
- Component layer: StudentAnnouncements and StudentChat compose UI logic.
- Utility layer: chatApi encapsulates data access.
- Infrastructure layer: Supabase client connects to database and storage.

```mermaid
graph TB
subgraph "Presentation"
AP["Announcements Page"]
CP["Chat Page"]
end
subgraph "Components"
SA["StudentAnnouncements"]
SC["StudentChat"]
CH["Chat"]
end
subgraph "Utilities"
CA["chatApi"]
end
subgraph "Infrastructure"
SB["Supabase Client"]
DB["Supabase Database"]
ST["Supabase Storage"]
end
AP --> SA
CP --> SC
SC --> CH
CH --> CA
SA --> SB
CA --> SB
SB --> DB
CA --> ST
```

**Diagram sources**
- [announcements page:1-8](file://app/(student)/announcements/page.jsx#L1-L8)
- [chat page:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentAnnouncements component:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)
- [StudentChat component:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat component:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi utility:1-153](file://src/utils/chatApi.js#L1-L153)
- [Supabase client:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Announcement System
The announcement system provides:
- Audience scoping: all students, public, or class-specific.
- Pinning: pinned announcements appear first.
- Error handling: shows error state when loading fails.
- Empty states: indicates no announcements available.

Data flow:
- On mount, if the student has a class, fetch announcements matching the OR filter for audiences.
- Sort by pinned descending, then created_at descending.
- Render each announcement with title, body, date, and pinned badge.

```mermaid
flowchart TD
Start(["Mount StudentAnnouncements"]) --> CheckClass{"Has student.class?"}
CheckClass --> |No| End(["Render nothing"])
CheckClass --> |Yes| Fetch["Query jmis_announcements<br/>audience=all_students | public | class:<class>"]
Fetch --> Success{"Query success?"}
Success --> |No| Err["Set error state"]
Success --> |Yes| Sort["Sort by pinned desc, created_at desc"]
Sort --> Render["Render cards with pinned badge and content"]
Err --> End
Render --> End
```

**Diagram sources**
- [StudentAnnouncements component:17-38](file://src/pages_components/StudentAnnouncements.jsx#L17-L38)
- [StudentAnnouncements component:40-71](file://src/pages_components/StudentAnnouncements.jsx#L40-L71)

**Section sources**
- [StudentAnnouncements component:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)

### Real-Time Chat Implementation
The chat feature enables:
- Conversation list with search.
- Thread view with day separators, quoted replies, and message metadata.
- Composer with auto-growing textarea, file attachment, and keyboard shortcuts.
- Edit and delete actions for own messages.
- Contact picker modal to start new chats with school office or class teachers.

Current synchronization approach:
- Polling-based refresh:
  - Conversation list polls every 10 seconds.
  - Active thread messages poll every 5 seconds.
- No active Supabase real-time subscriptions are implemented in the current codebase.

```mermaid
sequenceDiagram
participant U as "User"
participant CH as "Chat Component"
participant API as "chatApi"
participant SB as "Supabase Client"
participant DB as "Database"
participant ST as "Storage"
U->>CH : Open conversation
CH->>API : openConversation(params)
API->>SB : Query jmis_chat_conversations
SB-->>API : Existing or insert conversation
API-->>CH : Conversation object
U->>CH : Send message (text/file)
CH->>API : sendMessage({conversationId, me, body, attachment})
API->>ST : uploadAttachment(file) (if any)
ST-->>API : {url, name, mime, size}
API->>DB : Insert jmis_chat_messages
DB-->>API : Message row
API->>DB : Update jmis_chat_conversations.updated_at
API-->>CH : Sent message
CH->>CH : Refresh messages (poll)
```

**Diagram sources**
- [Chat component:85-118](file://src/components/Chat.jsx#L85-L118)
- [chatApi utility:29-54](file://src/utils/chatApi.js#L29-L54)
- [chatApi utility:78-97](file://src/utils/chatApi.js#L78-L97)
- [chatApi utility:116-127](file://src/utils/chatApi.js#L116-L127)

#### Chat and StudentChat Components
- StudentChat:
  - Builds the “me” identity for the student.
  - Defines listFilter to scope conversations to the student.
  - loadContacts returns the school office plus class teachers discovered via chatApi.findClassTeachers.
  - getPeer maps conversation metadata to display labels.
- Chat:
  - Manages local state for conversations, active thread, messages, filters, composer, pending uploads, editing, and reply-to.
  - Uses chatApi functions for all data operations.
  - Implements UI interactions: search, open contacts modal, attach files, reply quoting, edit/delete, copy text.

```mermaid
classDiagram
class StudentChat {
+me
+listFilter
+loadContacts()
+getPeer(conv)
}
class Chat {
+state : convs, active, msgs, filter, text, replyTo, editId, editText, pending, sending, picker
+openThread(c)
+onSend()
+onPickFile(e)
+onEditSave(id)
+onDelete(id)
+renderAttachment(m)
}
class chatApi {
+openConversation(c)
+listConversations(filter)
+getMessages(conversationId)
+sendMessage(data)
+editMessage(id, body)
+deleteMessage(id)
+uploadAttachment(conversationId, file)
+findClassTeachers(className)
}
StudentChat --> Chat : "configures"
Chat --> chatApi : "uses"
```

**Diagram sources**
- [StudentChat component:11-47](file://src/components/StudentChat.jsx#L11-L47)
- [Chat component:33-169](file://src/components/Chat.jsx#L33-L169)
- [chatApi utility:29-153](file://src/utils/chatApi.js#L29-L153)

**Section sources**
- [StudentChat component:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat component:1-328](file://src/components/Chat.jsx#L1-L328)

#### Message Formatting and Conversation Management
- Day separators: Messages are grouped by day with labels like “Today”, “Yesterday”, or formatted dates.
- Quoted replies: When replying to a message, the original content is shown as a quote above the response.
- Metadata: Timestamps and “edited” indicators are displayed.
- Attachment rendering: Images are previewed inline; other files show a clickable link with name and size.
- Conversation management:
  - List polling updates the sidebar periodically.
  - Opening a conversation ensures it exists or creates it with a stable pair_key.
  - Sending a message updates the conversation’s updated_at timestamp to keep ordering fresh.

```mermaid
flowchart TD
MStart(["Render message list"]) --> GroupByDay["Group messages by day"]
GroupByDay --> ShowQuote{"Has reply_to_id?"}
ShowQuote --> |Yes| Quote["Show quoted message snippet"]
ShowQuote --> |No| Body["Render body text"]
Quote --> Attachments["Render attachments if present"]
Body --> Attachments
Attachments --> Meta["Show timestamp and edited indicator"]
Meta --> Actions["Show reply/copy/edit/delete actions"]
Actions --> MEnd(["Done"])
```

**Diagram sources**
- [Chat component:227-275](file://src/components/Chat.jsx#L227-L275)

**Section sources**
- [Chat component:227-275](file://src/components/Chat.jsx#L227-L275)

#### File Attachment Capabilities
- Size limit: Enforced at 2 MB per file.
- Upload process:
  - Validate size before upload.
  - Generate a unique path under a storage bucket prefix.
  - Upload to Supabase Storage with correct MIME type.
  - Return a public URL along with file metadata.
- UI feedback:
  - Shows uploading status and file name.
  - Allows canceling an attachment before sending.
  - Displays images inline and non-image files as links.

```mermaid
flowchart TD
AStart(["Select file"]) --> ValidateSize{"Size <= 2MB?"}
ValidateSize --> |No| Error["Show error toast"]
ValidateSize --> |Yes| Upload["Upload to Supabase Storage"]
Upload --> PublicURL["Generate public URL"]
PublicURL --> Pending["Set pending result"]
Pending --> Send["Attach to message on send"]
Error --> AEnd(["Exit"])
Send --> AEnd
```

**Diagram sources**
- [Chat component:120-128](file://src/components/Chat.jsx#L120-L128)
- [chatApi utility:116-127](file://src/utils/chatApi.js#L116-L127)

**Section sources**
- [Chat component:120-128](file://src/components/Chat.jsx#L120-L128)
- [chatApi utility:116-127](file://src/utils/chatApi.js#L116-L127)

#### chatApi Utility Functions
- openConversation: Ensures a conversation exists for a given student and school-side participant; handles concurrent creation.
- listConversations: Returns recent conversations filtered by student, teacher, or admin scope.
- getMessages: Retrieves up to 500 messages ordered by creation time.
- sendMessage: Inserts a message and updates conversation updated_at.
- editMessage: Updates message body and sets edited_at.
- deleteMessage: Soft-deletes a message by clearing content and flags.
- uploadAttachment: Validates size, uploads to storage, and returns public URL metadata.
- findClassTeachers: Discovers teachers assigned to a class, with fallbacks.

```mermaid
flowchart TD
CStart(["Call chatApi function"]) --> Dispatch{"Function"}
Dispatch --> |openConversation| OC["Check existing pair_key<br/>Insert if missing"]
Dispatch --> |listConversations| LC["Build query with filters<br/>Order by updated_at"]
Dispatch --> |getMessages| GM["Select messages by conversation_id<br/>Order by created_at"]
Dispatch --> |sendMessage| SM["Insert message<br/>Update conversation updated_at"]
Dispatch --> |editMessage| EM["Update body and edited_at"]
Dispatch --> |deleteMessage| DM["Soft-delete fields"]
Dispatch --> |uploadAttachment| UA["Validate size<br/>Upload to storage<br/>Return public URL"]
Dispatch --> |findClassTeachers| FT["Query assignments/fallback<br/>Resolve staff names"]
OC --> CEnd(["Return result"])
LC --> CEnd
GM --> CEnd
SM --> CEnd
EM --> CEnd
DM --> CEnd
UA --> CEnd
FT --> CEnd
```

**Diagram sources**
- [chatApi utility:29-153](file://src/utils/chatApi.js#L29-L153)

**Section sources**
- [chatApi utility:1-153](file://src/utils/chatApi.js#L1-L153)

#### Integration with Supabase
- Database tables used:
  - jmis_announcements: For announcements with audience and pinned fields.
  - jmis_chat_conversations: For conversation metadata and timestamps.
  - jmis_chat_messages: For message content and attachment references.
  - jmis_staff_assignments and jmis_staff: For teacher discovery.
- Storage:
  - Bucket named “passport” with prefix “chat”.
  - Public URLs generated for attachments.

```mermaid
erDiagram
JMIS_ANNOUNCEMENTS {
uuid id PK
string title
text body
datetime created_at
enum audience
boolean pinned
}
JMIS_CHAT_CONVERSATIONS {
uuid id PK
string pair_key UK
string student_id
string student_name
string student_class
enum school_type
string teacher_staff_id
string school_label
datetime updated_at
}
JMIS_CHAT_MESSAGES {
uuid id PK
uuid conversation_id FK
enum sender_side
string sender_key
string sender_name
text body
uuid reply_to_id
string attachment_url
string attachment_name
string attachment_mime
int attachment_size
boolean deleted
datetime created_at
datetime edited_at
}
JIMIS_STAFF_ASSIGNMENTS {
uuid staff_id FK
enum assignment_type
string class
}
JIMIS_STAFF {
uuid id PK
string name
string class_assigned
}
JIMIS_CHAT_CONVERSATIONS ||--o{ JIMIS_CHAT_MESSAGES : "has many"
JIMIS_STAFF_ASSIGNMENTS }o--|| JIMIS_STAFF : "assigned to"
```

**Diagram sources**
- [StudentAnnouncements component:22-29](file://src/pages_components/StudentAnnouncements.jsx#L22-L29)
- [chatApi utility:29-153](file://src/utils/chatApi.js#L29-L153)

**Section sources**
- [StudentAnnouncements component:22-29](file://src/pages_components/StudentAnnouncements.jsx#L22-L29)
- [chatApi utility:29-153](file://src/utils/chatApi.js#L29-L153)

## Dependency Analysis
- Pages depend on components:
  - Announcements page depends on StudentAnnouncements.
  - Chat page depends on StudentChat.
- StudentChat composes Chat and relies on chatApi for teacher discovery.
- Chat depends on chatApi for all data operations.
- chatApi depends on supabaseClient for database and storage access.
- StudentShell provides authentication context and navigation but does not directly manage announcements or chat data.

```mermaid
graph LR
AP["Announcements Page"] --> SA["StudentAnnouncements"]
CP["Chat Page"] --> SC["StudentChat"]
SC --> CH["Chat"]
CH --> CA["chatApi"]
CA --> SB["supabaseClient"]
```

**Diagram sources**
- [announcements page:1-8](file://app/(student)/announcements/page.jsx#L1-L8)
- [chat page:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat component:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat component:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi utility:1-153](file://src/utils/chatApi.js#L1-L153)
- [Supabase client:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [announcements page:1-8](file://app/(student)/announcements/page.jsx#L1-L8)
- [chat page:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat component:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat component:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi utility:1-153](file://src/utils/chatApi.js#L1-L153)
- [Supabase client:1-7](file://src/supabaseClient.js#L1-L7)

## Performance Considerations
- Polling intervals:
  - Conversation list refreshes every 10 seconds.
  - Active thread messages refresh every 5 seconds.
  - These intervals balance freshness with network overhead.
- Pagination and limits:
  - Messages are limited to 500 rows per conversation to prevent large payloads.
  - Conversations are limited to 200 rows.
- Attachment constraints:
  - 2 MB limit reduces bandwidth usage and storage costs.
- Rendering optimizations:
  - useMemo for computed lists and mappings.
  - Auto-growing textarea avoids layout thrashing.
- Network resilience:
  - Errors are caught and surfaced via toast notifications.
  - Soft deletes preserve conversation history while hiding content.

Recommendations:
- Replace polling with Supabase real-time subscriptions for true live updates.
- Implement cursor-based pagination for long conversations.
- Debounce search inputs in conversation list and contacts modal.
- Cache conversation metadata locally to reduce repeated queries.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Failed to load announcements:
  - Check network connectivity and Supabase environment variables.
  - Verify audience filter matches the student’s class.
- Unable to send messages:
  - Ensure conversation exists; openConversation handles concurrent creation.
  - Confirm file size is within the 2 MB limit.
  - Check Supabase Storage permissions for the bucket and prefix.
- Missing class teachers:
  - Verify jmis_staff_assignments entries for the class.
  - Fall back to jmis_staff.class_assigned if necessary.
- UI not updating:
  - Confirm polling intervals are running.
  - Inspect console for errors thrown by chatApi functions.

Operational notes:
- Toast notifications provide immediate user feedback for errors and successes.
- Soft deletes hide message content without breaking conversation structure.
- StudentShell manages session validity and redirects to login when invalid.

**Section sources**
- [StudentAnnouncements component:32-34](file://src/pages_components/StudentAnnouncements.jsx#L32-L34)
- [Chat component:111-118](file://src/components/Chat.jsx#L111-L118)
- [chatApi utility:46-52](file://src/utils/chatApi.js#L46-L52)
- [chatApi utility:116-127](file://src/utils/chatApi.js#L116-L127)
- [chatApi utility:133-151](file://src/utils/chatApi.js#L133-L151)
- [StudentShell component:55-84](file://src/components/StudentShell.jsx#L55-L84)

## Conclusion
The communication platform delivers a robust set of features for announcements and messaging:
- Announcements support audience scoping and pinning for prioritized visibility.
- Chat provides a full-featured interface for student-teacher and student-office communication, including file attachments, reply chains, and message editing/deletion.
- The current implementation uses polling for synchronization; adopting Supabase real-time subscriptions will enhance responsiveness and reduce server load.
- Proper error handling, soft deletes, and size limits ensure a resilient user experience.

Future enhancements should focus on real-time subscriptions, pagination, caching, and performance tuning to scale effectively as usage grows.

[No sources needed since this section summarizes without analyzing specific files]