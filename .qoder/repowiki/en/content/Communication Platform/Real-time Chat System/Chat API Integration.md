# Chat API Integration

<cite>
**Referenced Files in This Document**
- [chatApi.js](file://src/utils/chatApi.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [Chat.jsx](file://src/components/Chat.jsx)
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
- [page.jsx](file://app/(student)/chat/page.jsx)
- [Chat.css](file://src/styles/Chat.css)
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
This document explains the chat integration layer for the student portal. It covers:
- The chatApi utility functions for conversation and message operations, including contact discovery via findClassTeachers.
- How the UI composes these utilities to send messages, load history, and manage conversations.
- The Supabase-backed data model used by the chat (tables referenced by the client).
- Error handling strategies around network failures, token management, and validation.
- Real-time considerations and recommendations for live messaging.
- Performance guidance for pagination, caching, and database efficiency.

The implementation is a Next.js application using React components that call Supabase from the browser via an anonymous client. Identity is carried per call because parents do not have an auth account; students are identified by their student id.

## Project Structure
The chat feature spans a small set of focused files:
- Data access layer: src/utils/chatApi.js
- Supabase client initialization: src/supabaseClient.js
- Shared chat UI component: src/components/Chat.jsx
- Student-specific wiring: src/components/StudentChat.jsx
- Route entry point: app/(student)/chat/page.jsx
- Styling: src/styles/Chat.css
- Dependencies: package.json

```mermaid
graph TB
subgraph "Next.js App"
Route["app/(student)/chat/page.jsx"]
StudentChat["src/components/StudentChat.jsx"]
ChatUI["src/components/Chat.jsx"]
Styles["src/styles/Chat.css"]
end
subgraph "Data Layer"
ChatAPI["src/utils/chatApi.js"]
SupabaseClient["src/supabaseClient.js"]
end
subgraph "Supabase"
ConvTable["jmis_chat_conversations"]
MsgTable["jmis_chat_messages"]
Storage["Storage Bucket 'passport'"]
end
Route --> StudentChat --> ChatUI
ChatUI --> ChatAPI
ChatAPI --> SupabaseClient
SupabaseClient --> ConvTable
SupabaseClient --> MsgTable
ChatAPI --> Storage
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [package.json:1-31](file://package.json#L1-L31)

## Core Components
- chatApi.js: Exposes functions for opening/listing conversations, sending/editing/deleting messages, uploading attachments, formatting sizes, generating pair keys, and discovering class teachers.
- supabaseClient.js: Creates a Supabase client using environment variables.
- Chat.jsx: A reusable chat UI with conversation list, thread view, composer, file attachment, reply quoting, edit/delete actions, and polling-based refresh.
- StudentChat.jsx: Wires up the student context, builds the “me” identity, filters conversations by student, and loads contacts (school office + class teachers).
- page.jsx: Renders the StudentChat component as the chat route.

Key responsibilities:
- Conversation lifecycle: openConversation, listConversations
- Message CRUD: getMessages, sendMessage, editMessage, deleteMessage
- Attachments: uploadAttachment with size limit enforcement
- Contact discovery: findClassTeachers

**Section sources**
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)

## Architecture Overview
The chat integrates at three layers:
- UI layer (React): Presents conversations, messages, and composer controls.
- Utility layer (chatApi.js): Encapsulates all Supabase calls and business rules.
- Data layer (Supabase): Stores conversations and messages, and hosts attachments in storage.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "Chat.jsx"
participant API as "chatApi.js"
participant SB as "Supabase Client"
participant DB as "Supabase Database"
participant Store as "Supabase Storage"
User->>UI : Click "New chat"
UI->>API : openConversation({studentId, schoolType, ...})
API->>SB : select jmis_chat_conversations by pair_key
SB-->>API : existing or null
alt exists
API-->>UI : return existing conversation
else not exists
API->>SB : insert jmis_chat_conversations
SB-->>DB : persist row
DB-->>SB : inserted row
SB-->>API : inserted row
API-->>UI : return new conversation
end
User->>UI : Type message + attach file
UI->>API : uploadAttachment(conversationId, file)
API->>Store : upload(file)
Store-->>API : publicUrl
API-->>UI : {url, name, mime, size}
UI->>API : sendMessage({conversationId, me, body, attachment, replyToId})
API->>SB : insert jmis_chat_messages
SB-->>DB : persist message
DB-->>SB : inserted message
API->>SB : update jmis_chat_conversations.updated_at
SB-->>DB : update timestamp
API-->>UI : message object
```

**Diagram sources**
- [Chat.jsx:85-118](file://src/components/Chat.jsx#L85-L118)
- [chatApi.js:29-97](file://src/utils/chatApi.js#L29-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

## Detailed Component Analysis

### chatApi.js: Utility Functions
Responsibilities:
- Conversation management:
  - openConversation: Idempotent creation using a deterministic pair_key; handles concurrent creation by refetching on error.
  - listConversations: Filters by student, teacher, or admin scope; orders by updated_at descending; limits results.
- Message operations:
  - getMessages: Fetches messages for a conversation ordered by created_at ascending; caps at a fixed limit.
  - sendMessage: Inserts a message and updates conversation updated_at.
  - editMessage: Trims body and sets edited_at.
  - deleteMessage: Soft-deletes by clearing content and marking deleted.
- Attachments:
  - uploadAttachment: Enforces MAX_ATTACHMENT_BYTES, constructs a path under a prefix, uploads to storage, and returns metadata.
- Helpers:
  - fmtSize: Human-readable byte formatting.
  - pairKey: Deterministic key for conversation uniqueness.
- Contact discovery:
  - findClassTeachers: Two-tier lookup—first by staff assignments for class_teacher, then fallback to staff rows with class_assigned.

Error handling patterns:
- Network/database errors are thrown to callers.
- Concurrent conversation creation is handled by re-querying after insert failure.
- Attachment size validation throws descriptive errors.

Complexity notes:
- openConversation: O(1) lookup plus O(1) insert; worst-case double read on conflict.
- listConversations: Single query with server-side ordering and limit.
- getMessages: Single query with ordering and limit.
- sendMessage: One insert plus one update.
- findClassTeachers: Up to two queries; first limited, second limited.

```mermaid
flowchart TD
Start([Function Entry]) --> ValidateInput["Validate inputs<br/>and normalize types"]
ValidateInput --> CheckExisting{"Conversation exists?"}
CheckExisting --> |Yes| ReturnExisting["Return existing conversation"]
CheckExisting --> |No| InsertConv["Insert conversation row"]
InsertConv --> InsertOk{"Insert succeeded?"}
InsertOk --> |Yes| ReturnInserted["Return inserted conversation"]
InsertOk --> |No| RetryFetch["Retry fetch by pair_key"]
RetryFetch --> FoundAgain{"Found again?"}
FoundAgain --> |Yes| ReturnExisting
FoundAgain --> |No| ThrowError["Throw error"]
```

**Diagram sources**
- [chatApi.js:29-54](file://src/utils/chatApi.js#L29-L54)

**Section sources**
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

### Supabase Client Initialization
- Creates a Supabase client using NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
- No authentication middleware is applied here; the chat relies on RLS policies defined in the database (not visible in this repository).

Operational implications:
- All requests use the anon key.
- Security boundaries must be enforced server-side via Row Level Security policies on the tables used by the chat.

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

### Chat.jsx: Reusable UI
Responsibilities:
- Loads and polls conversations list.
- Loads and polls messages for the active conversation.
- Handles composing, replying, editing, deleting, and attaching files.
- Provides a modal for selecting contacts via a provided loadContacts function.

State and interactions:
- Conversations list refreshed every 10 seconds.
- Messages refreshed every 5 seconds when a thread is open.
- Auto-scroll to bottom on new messages.
- File picker enforces size limit before upload.

Real-time behavior:
- Polling-based refresh rather than real-time subscriptions.
- Optimistic UI updates are minimal; most state changes come from re-fetching.

```mermaid
sequenceDiagram
participant UI as "Chat.jsx"
participant API as "chatApi.js"
participant SB as "Supabase Client"
UI->>API : listConversations(filter)
API->>SB : select jmis_chat_conversations
SB-->>API : conversations[]
API-->>UI : conversations[]
UI->>API : getMessages(conversationId)
API->>SB : select jmis_chat_messages
SB-->>API : messages[]
API-->>UI : messages[]
UI->>API : uploadAttachment(conversationId, file)
API->>SB : storage.upload()
SB-->>API : publicUrl
API-->>UI : attachment metadata
UI->>API : sendMessage(...)
API->>SB : insert jmis_chat_messages
SB-->>API : message
API-->>UI : message
```

**Diagram sources**
- [Chat.jsx:50-78](file://src/components/Chat.jsx#L50-L78)
- [Chat.jsx:108-128](file://src/components/Chat.jsx#L108-L128)
- [chatApi.js:56-97](file://src/utils/chatApi.js#L56-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

**Section sources**
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)

### StudentChat.jsx: Student Context Wiring
Responsibilities:
- Builds the “me” identity with side=“student”, key derived from student id, and name.
- Defines listFilter to show only the current student’s conversations.
- Implements loadContacts to include:
  - School Admin/Office contact.
  - Class teachers discovered via findClassTeachers(student.class).
- Maps conversations to peer display info.

Contact discovery workflow:
- Calls findClassTeachers with the student’s class.
- Combines office and teacher contacts into a unified list for the UI.

```mermaid
flowchart TD
Start([Load Contacts]) --> Office["Create office contact"]
Office --> Teachers["Call findClassTeachers(class)"]
Teachers --> Combine["Combine office + teachers"]
Combine --> MapFields["Map fields for UI (title, subtitle, kind, etc.)"]
MapFields --> End([Return contacts])
```

**Diagram sources**
- [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

**Section sources**
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

### page.jsx: Route Entry
Renders the StudentChat component as the chat page.

**Section sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)

## Dependency Analysis
High-level dependencies:
- Chat.jsx depends on chatApi.js for all data operations.
- StudentChat.jsx depends on Chat.jsx and chatApi.js for contact discovery.
- chatApi.js depends on supabaseClient.js for Supabase access.
- supabaseClient.js depends on @supabase/supabase-js.

```mermaid
graph LR
ChatJSX["Chat.jsx"] --> ChatAPI["chatApi.js"]
StudentChatJSX["StudentChat.jsx"] --> ChatJSX
StudentChatJSX --> ChatAPI
ChatAPI --> SupabaseClient["supabaseClient.js"]
SupabaseClient --> NPM["@supabase/supabase-js"]
```

**Diagram sources**
- [Chat.jsx:1-13](file://src/components/Chat.jsx#L1-L13)
- [StudentChat.jsx:1-6](file://src/components/StudentChat.jsx#L1-L6)
- [chatApi.js:11-11](file://src/utils/chatApi.js#L11-L11)
- [supabaseClient.js:1-1](file://src/supabaseClient.js#L1-L1)
- [package.json:11-13](file://package.json#L11-L13)

**Section sources**
- [Chat.jsx:1-13](file://src/components/Chat.jsx#L1-L13)
- [StudentChat.jsx:1-6](file://src/components/StudentChat.jsx#L1-L6)
- [chatApi.js:11-11](file://src/utils/chatApi.js#L11-L11)
- [supabaseClient.js:1-1](file://src/supabaseClient.js#L1-L1)
- [package.json:11-13](file://package.json#L11-L13)

## Detailed Component Analysis

### Supabase Database Schema for Chat
The client references the following tables and columns:
- jmis_chat_conversations
  - pair_key: unique identifier for a student-to-school thread.
  - student_id, student_name, student_class: student context.
  - school_type: “admin” or “teacher”.
  - teacher_staff_id: optional staff id for teacher threads.
  - school_label: display label for the school side.
  - updated_at: last activity timestamp.
- jmis_chat_messages
  - conversation_id: FK to conversations.
  - sender_side, sender_key, sender_name: identity of the sender.
  - body: message text.
  - reply_to_id: optional reference to a parent message.
  - attachment_url, attachment_name, attachment_mime, attachment_size: attachment metadata.
  - deleted: soft-delete flag.
  - edited_at: last edit timestamp.
  - created_at: creation timestamp.

Notes:
- The schema definition SQL is referenced in comments but not included in this repository. Ensure the above columns exist in your Supabase project.
- Row Level Security policies should restrict access based on student_id and teacher_staff_id where applicable.

**Section sources**
- [chatApi.js:29-97](file://src/utils/chatApi.js#L29-L97)
- [chatApi.js:108-114](file://src/utils/chatApi.js#L108-L114)

### Query Patterns for Efficient Retrieval
- Conversation listing:
  - Filter by student_id or teacher scope; order by updated_at desc; limit to 200.
- Message loading:
  - Filter by conversation_id; order by created_at asc; limit to 500.
- Attachment retrieval:
  - Use public URLs returned from storage; no additional DB reads required.

Recommendations:
- Add indexes on jmis_chat_conversations.student_id, jmis_chat_conversations.teacher_staff_id, and jmis_chat_messages.conversation_id to optimize filtering and ordering.
- Consider partitioning or archiving old messages if histories grow large.

**Section sources**
- [chatApi.js:56-76](file://src/utils/chatApi.js#L56-L76)

### Real-Time Subscription Setup
Current implementation uses polling:
- Conversations list refreshes every 10 seconds.
- Active thread messages refresh every 5 seconds.

For true real-time messaging:
- Subscribe to changes on jmis_chat_messages for the active conversation_id.
- Optionally subscribe to jmis_chat_conversations.updated_at changes to refresh lists without full reloads.
- Manage subscription lifecycles in React hooks to avoid leaks.

[No sources needed since this section provides general guidance]

### Error Handling Strategies
- Network and database errors:
  - chatApi functions throw errors; Chat.jsx catches and shows toast notifications.
- Authentication tokens:
  - Uses anon key; ensure RLS policies protect data. If switching to authenticated users, inject user context and adjust filters accordingly.
- Data validation:
  - Body trimming and empty checks before sending.
  - Attachment size validation against MAX_ATTACHMENT_BYTES.
  - Pair key normalization ensures consistent conversation matching.

**Section sources**
- [Chat.jsx:50-53](file://src/components/Chat.jsx#L50-L53)
- [Chat.jsx:108-118](file://src/components/Chat.jsx#L108-L118)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

### Implementation Examples

#### Sending a Message
Flow:
1. User composes text and optionally attaches a file.
2. If there is an attachment, uploadAttachment is called first.
3. sendMessage is invoked with conversationId, me, body, attachment metadata, and optional replyToId.
4. On success, the UI clears input and refreshes messages and conversations.

```mermaid
sequenceDiagram
participant UI as "Chat.jsx"
participant API as "chatApi.js"
participant SB as "Supabase Client"
UI->>API : uploadAttachment(conversationId, file)
API->>SB : storage.upload()
SB-->>API : publicUrl
API-->>UI : attachment metadata
UI->>API : sendMessage({conversationId, me, body, attachment, replyToId})
API->>SB : insert jmis_chat_messages
SB-->>API : message
API-->>UI : message
```

**Diagram sources**
- [Chat.jsx:108-118](file://src/components/Chat.jsx#L108-L118)
- [chatApi.js:78-97](file://src/utils/chatApi.js#L78-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

**Section sources**
- [Chat.jsx:108-118](file://src/components/Chat.jsx#L108-L118)
- [chatApi.js:78-97](file://src/utils/chatApi.js#L78-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

#### Loading Conversation History
Flow:
1. When a conversation becomes active, getMessages is called.
2. Results are stored in local state and displayed.
3. A timer periodically refreshes messages while the thread is open.

```mermaid
flowchart TD
Start([Open Thread]) --> LoadMsgs["getMessages(conversationId)"]
LoadMsgs --> SetState["Set messages in state"]
SetState --> Timer["Start interval to refresh every 5s"]
Timer --> Refresh["getMessages(conversationId)"]
Refresh --> UpdateState["Update messages in state"]
UpdateState --> Timer
```

**Diagram sources**
- [Chat.jsx:62-78](file://src/components/Chat.jsx#L62-L78)
- [chatApi.js:68-76](file://src/utils/chatApi.js#L68-L76)

**Section sources**
- [Chat.jsx:62-78](file://src/components/Chat.jsx#L62-L78)
- [chatApi.js:68-76](file://src/utils/chatApi.js#L68-L76)

#### Contact Discovery Workflow
Flow:
1. StudentChat calls findClassTeachers with the student’s class.
2. chatApi attempts to resolve teachers via staff assignments; falls back to class_assigned column.
3. StudentChat combines office and teacher contacts for the UI.

```mermaid
flowchart TD
Start([Find Class Teachers]) --> QueryAssign["Query jmis_staff_assignments by assignment_type='class_teacher' and class"]
QueryAssign --> BuildIds["Build unique staff ids"]
BuildIds --> QueryStaff["Query jmis_staff by ids"]
QueryStaff --> ResultA["Return staff list"]
ResultA --> HasResult{"Any results?"}
HasResult --> |Yes| Done([Return teachers])
HasResult --> |No| Fallback["Query jmis_staff by class_assigned"]
Fallback --> ResultB["Return fallback staff list"]
ResultB --> Done
```

**Diagram sources**
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)
- [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)

**Section sources**
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)
- [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)

## Dependency Analysis
- External libraries:
  - @supabase/supabase-js: Supabase client SDK.
  - react-toastify: Toast notifications for user feedback.
  - react-icons: Icons used in the UI.
- Internal modules:
  - Chat.jsx imports chatApi.js functions.
  - StudentChat.jsx imports Chat.jsx and findClassTeachers.

**Section sources**
- [package.json:11-19](file://package.json#L11-L19)
- [Chat.jsx:1-13](file://src/components/Chat.jsx#L1-L13)
- [StudentChat.jsx:1-6](file://src/components/StudentChat.jsx#L1-L6)

## Performance Considerations
- Pagination of large message histories:
  - Current getMessages caps at 500 rows. For larger histories, implement cursor-based pagination (e.g., last created_at/id) and load older pages on demand.
- Caching strategies:
  - Cache recent messages in memory per conversation.
  - Debounce repeated list refreshes if multiple tabs are open.
  - Consider SWR or React Query for cache invalidation and background refetching.
- Connection pooling:
  - Supabase client manages connections; avoid creating multiple clients.
  - Batch operations where possible (e.g., batched inserts for bulk imports).
- Database optimization:
  - Indexes on conversation_id, student_id, teacher_staff_id, and updated_at.
  - Partition messages by date ranges if growth is significant.
- Real-time vs polling:
  - Replace polling with Supabase realtime subscriptions to reduce bandwidth and latency.
  - Unsubscribe on component unmount to prevent leaks.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Messages not appearing:
  - Verify getMessages is called with the correct conversationId.
  - Check network tab for Supabase errors; ensure RLS policies allow access.
- Attachments fail to upload:
  - Confirm file size is within MAX_ATTACHMENT_BYTES.
  - Ensure storage bucket “passport” exists and has appropriate policies.
- Duplicate conversations:
  - openConversation handles concurrency by refetching; verify pair_key generation is consistent.
- Slow conversation list:
  - Ensure indexes exist on student_id and updated_at.
  - Reduce limit if necessary or implement pagination.

**Section sources**
- [chatApi.js:29-54](file://src/utils/chatApi.js#L29-L54)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [Chat.jsx:50-78](file://src/components/Chat.jsx#L50-L78)

## Conclusion
The chat integration layer provides a clear separation between UI and data access, leveraging Supabase for persistence and storage. The current implementation uses polling for real-time updates and simple limits for message history. To scale further, adopt pagination, caching, and real-time subscriptions, and enforce robust RLS policies to secure data access.

[No sources needed since this section summarizes without analyzing specific files]