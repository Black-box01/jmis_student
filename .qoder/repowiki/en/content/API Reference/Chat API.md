# Chat API

<cite>
**Referenced Files in This Document**
- [chatApi.js](file://src/utils/chatApi.js)
- [Chat.jsx](file://src/components/Chat.jsx)
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
- [page.jsx](file://app/(student)/chat/page.jsx)
- [supabaseClient.js](file://src/supabaseClient.js)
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
This document provides comprehensive API documentation for the chat system utilities used by the student portal and shared across parent, staff, and admin contexts. It covers:
- Conversation management: openConversation, listConversations
- Message operations: getMessages, sendMessage, editMessage, deleteMessage
- File attachments: uploadAttachment
- Contact discovery: findClassTeachers
It also documents Supabase integration with jmis_chat_conversations and jmis_chat_messages tables, authentication patterns, real-time messaging capabilities, file upload limits (2 MB), storage bucket configuration, and performance considerations for large message histories.

## Project Structure
The chat feature is implemented as a reusable React component and a shared data layer that interacts with Supabase. The student portal composes the chat UI and wires up identity and contact discovery.

```mermaid
graph TB
subgraph "Next.js App"
Route["app/(student)/chat/page.jsx"]
StudentChat["src/components/StudentChat.jsx"]
ChatUI["src/components/Chat.jsx"]
end
subgraph "Data Layer"
ChatAPI["src/utils/chatApi.js"]
Supabase["src/supabaseClient.js"]
end
subgraph "Supabase"
DB["jmis_chat_conversations"]
MSG["jmis_chat_messages"]
BUCKET["Storage Bucket 'passport' /chat/"]
end
Route --> StudentChat --> ChatUI --> ChatAPI --> Supabase
Supabase --> DB
Supabase --> MSG
Supabase --> BUCKET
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

## Core Components
- Shared data layer: src/utils/chatApi.js
  - Exposes functions to manage conversations and messages against Supabase.
  - Handles attachment uploads to a public storage bucket.
  - Provides helper utilities for formatting sizes and pairing keys.
- Reusable UI: src/components/Chat.jsx
  - Implements conversation list, thread view, composer, editing, deletion, reply quoting, and file attachment handling.
  - Uses polling to refresh messages and conversation lists.
- Student portal integration: src/components/StudentChat.jsx
  - Supplies user identity context and contact discovery using findClassTeachers.
  - Wires the Chat component with appropriate props.
- Next.js route: app/(student)/chat/page.jsx
  - Renders the StudentChat page.
- Supabase client: src/supabaseClient.js
  - Initializes the Supabase client from environment variables.

**Section sources**
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Architecture Overview
The chat architecture follows a layered approach:
- UI layer (React components) handles user interactions and local state.
- Data layer (chatApi.js) encapsulates all Supabase calls and business rules.
- Supabase provides relational data (PostgreSQL) and object storage.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "Chat.jsx"
participant API as "chatApi.js"
participant SB as "Supabase Client"
participant DB as "jmis_chat_conversations/jmis_chat_messages"
participant ST as "Storage Bucket 'passport'"
User->>UI : Open new chat
UI->>API : openConversation({studentId, schoolType, ...})
API->>SB : Query jmis_chat_conversations
SB-->>API : Existing or Inserted row
API-->>UI : Conversation object
User->>UI : Send message + optional attachment
UI->>API : uploadAttachment(conversationId, file)
API->>ST : Upload file under chat/<conversationId>/...
ST-->>API : Public URL
API-->>UI : Attachment metadata {url,name,mime,size}
UI->>API : sendMessage({conversationId, me, body, attachment, replyToId})
API->>DB : Insert message row
API->>DB : Update conversation.updated_at
DB-->>API : Created message
API-->>UI : Message object
```

**Diagram sources**
- [Chat.jsx:85-118](file://src/components/Chat.jsx#L85-L118)
- [chatApi.js:29-54](file://src/utils/chatApi.js#L29-L54)
- [chatApi.js:78-97](file://src/utils/chatApi.js#L78-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

## Detailed Component Analysis

### API Functions

#### openConversation
- Purpose: Create or retrieve a two-party conversation between a student/parent and a school-side participant (admin office or teacher).
- Parameters:
  - c.studentId: string — unique identifier for the student/parent.
  - c.schoolType: "admin" | "teacher" — indicates the recipient type.
  - c.studentName?: string — display name for the student/parent.
  - c.studentClass?: string — class affiliation.
  - c.teacherStaffId?: string — required when schoolType is "teacher".
  - c.schoolLabel?: string — label shown for the school side.
- Returns:
  - Promise resolving to a conversation object with fields including id, pair_key, student_id, student_name, student_class, school_type, teacher_staff_id, school_label, created_at, updated_at.
- Error Handling:
  - Throws database errors if insertion fails after concurrent retry.
- Notes:
  - Uses a deterministic pair_key derived from studentId, schoolType, and teacherStaffId to ensure idempotent creation.
  - Concurrent tab safety: refetches existing record on insert error.

Usage example path:
- [Chat.jsx:85-92](file://src/components/Chat.jsx#L85-L92)

**Section sources**
- [chatApi.js:29-54](file://src/utils/chatApi.js#L29-L54)
- [Chat.jsx:85-92](file://src/components/Chat.jsx#L85-L92)

#### listConversations
- Purpose: List conversations filtered by role and scope.
- Parameters:
  - filter.studentId?: string — show threads for a specific student.
  - filter.teacherStaffId?: string — show threads assigned to a teacher.
  - filter.adminAll?: boolean — admin sees every thread.
- Returns:
  - Promise resolving to an array of conversation objects ordered by updated_at descending, limited to 200.
- Error Handling:
  - Throws database errors.

Usage example path:
- [Chat.jsx:50-53](file://src/components/Chat.jsx#L50-L53)

**Section sources**
- [chatApi.js:56-64](file://src/utils/chatApi.js#L56-L64)
- [Chat.jsx:50-53](file://src/components/Chat.jsx#L50-L53)

#### getMessages
- Purpose: Fetch messages for a conversation.
- Parameters:
  - conversationId: string — ID of the conversation.
- Returns:
  - Promise resolving to an array of message objects ordered by created_at ascending, limited to 500.
- Error Handling:
  - Throws database errors.

Usage example path:
- [Chat.jsx:62-66](file://src/components/Chat.jsx#L62-L66)

**Section sources**
- [chatApi.js:68-76](file://src/utils/chatApi.js#L68-L76)
- [Chat.jsx:62-66](file://src/components/Chat.jsx#L62-L66)

#### sendMessage
- Purpose: Insert a new message into a conversation, optionally with an attachment and reply reference.
- Parameters:
  - conversationId: string
  - me: { side: "student"|"school", key: string, name: string }
  - body?: string — trimmed before saving.
  - attachment?: { url: string, name: string, mime: string, size: number }
  - replyToId?: string — ID of the message being replied to.
- Returns:
  - Promise resolving to the inserted message object.
- Side Effects:
  - Updates conversation.updated_at timestamp.
- Error Handling:
  - Throws database errors.

Usage example path:
- [Chat.jsx:108-118](file://src/components/Chat.jsx#L108-L118)

**Section sources**
- [chatApi.js:78-97](file://src/utils/chatApi.js#L78-L97)
- [Chat.jsx:108-118](file://src/components/Chat.jsx#L108-L118)

#### editMessage
- Purpose: Edit an existing message’s body and mark it as edited.
- Parameters:
  - id: string — message ID.
  - body: string — trimmed before saving; sets edited_at timestamp.
- Returns:
  - Promise resolving to the updated message object.
- Error Handling:
  - Throws database errors.

Usage example path:
- [Chat.jsx:130-133](file://src/components/Chat.jsx#L130-L133)

**Section sources**
- [chatApi.js:99-106](file://src/utils/chatApi.js#L99-L106)
- [Chat.jsx:130-133](file://src/components/Chat.jsx#L130-L133)

#### deleteMessage
- Purpose: Soft-delete a message by clearing content and marking deleted.
- Parameters:
  - id: string — message ID.
- Returns:
  - Promise that resolves on success.
- Behavior:
  - Sets deleted flag to true and clears body and attachment fields.
- Error Handling:
  - Throws database errors.

Usage example path:
- [Chat.jsx:135-139](file://src/components/Chat.jsx#L135-L139)

**Section sources**
- [chatApi.js:108-114](file://src/utils/chatApi.js#L108-L114)
- [Chat.jsx:135-139](file://src/components/Chat.jsx#L135-L139)

#### uploadAttachment
- Purpose: Upload a file to Supabase Storage and return its public URL and metadata.
- Parameters:
  - conversationId: string
  - file: File object
- Returns:
  - Promise resolving to { url: string, name: string, mime: string, size: number }.
- Constraints:
  - Maximum file size: 2 MB (MAX_ATTACHMENT_BYTES).
  - Stored under bucket "passport" at path prefix "chat/<conversationId>/<timestamp>_<random>.<ext>".
- Error Handling:
  - Throws size limit error or storage errors.

Usage example path:
- [Chat.jsx:120-128](file://src/components/Chat.jsx#L120-L128)

**Section sources**
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [Chat.jsx:120-128](file://src/components/Chat.jsx#L120-L128)

#### findClassTeachers
- Purpose: Discover teachers responsible for a given class.
- Parameters:
  - className: string
- Returns:
  - Array of { staffId: string, name: string }.
- Logic:
  - First attempts to fetch assignments via jmis_staff_assignments where assignment_type = "class_teacher" and class matches.
  - Falls back to querying jmis_staff rows where class_assigned equals the class.
  - Silently ignores failures in both queries and returns whatever results are available.

Usage example path:
- [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)

**Section sources**
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)
- [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)

### Authentication Patterns
- Identity is carried per call via the me object containing side, key, and name. For students/parents without auth accounts, identity is provided by the portal session rather than Supabase Auth.
- The Supabase client uses NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY for anonymous access to RLS-enabled tables.

References:
- [chatApi.js:1-11](file://src/utils/chatApi.js#L1-L11)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [chatApi.js:1-11](file://src/utils/chatApi.js#L1-L11)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

### Real-Time Messaging Capabilities
- Current implementation uses polling:
  - Conversation list refreshes every 10 seconds.
  - Active thread messages refresh every 5 seconds.
- No Supabase subscriptions are used in the current codebase.

References:
- [Chat.jsx:57-60](file://src/components/Chat.jsx#L57-L60)
- [Chat.jsx:74-77](file://src/components/Chat.jsx#L74-L77)

**Section sources**
- [Chat.jsx:57-60](file://src/components/Chat.jsx#L57-L60)
- [Chat.jsx:74-77](file://src/components/Chat.jsx#L74-L77)

### File Upload Limits and Storage Configuration
- Limit: 2 MB per file (MAX_ATTACHMENT_BYTES).
- Storage bucket: "passport".
- Path pattern: chat/<conversationId>/<timestamp>_<random>.<extension>.
- Public URLs are generated via Supabase Storage getPublicUrl.

References:
- [chatApi.js:13-15](file://src/utils/chatApi.js#L13-L15)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

**Section sources**
- [chatApi.js:13-15](file://src/utils/chatApi.js#L13-L15)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

### Supabase Database Schema Integration
- Tables used:
  - jmis_chat_conversations: stores conversation metadata and timestamps.
  - jmis_chat_messages: stores individual messages, sender info, attachments, and soft-delete flags.
- Additional tables referenced for contact discovery:
  - jmis_staff_assignments: assignment_type = "class_teacher" with class column.
  - jmis_staff: contains staff id and name, with class_assigned fallback.

Notes:
- The schema definition is maintained externally in jmischool/src/api/jmis_chat_setup.sql (referenced in comments).

References:
- [chatApi.js:1-9](file://src/utils/chatApi.js#L1-L9)
- [chatApi.js:31-53](file://src/utils/chatApi.js#L31-L53)
- [chatApi.js:68-97](file://src/utils/chatApi.js#L68-L97)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

**Section sources**
- [chatApi.js:1-9](file://src/utils/chatApi.js#L1-L9)
- [chatApi.js:31-53](file://src/utils/chatApi.js#L31-L53)
- [chatApi.js:68-97](file://src/utils/chatApi.js#L68-L97)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

### Usage Examples from Codebase
- Opening a conversation:
  - [Chat.jsx:85-92](file://src/components/Chat.jsx#L85-L92)
- Listing conversations:
  - [Chat.jsx:50-53](file://src/components/Chat.jsx#L50-L53)
- Loading messages:
  - [Chat.jsx:62-66](file://src/components/Chat.jsx#L62-L66)
- Sending a message:
  - [Chat.jsx:108-118](file://src/components/Chat.jsx#L108-L118)
- Editing a message:
  - [Chat.jsx:130-133](file://src/components/Chat.jsx#L130-L133)
- Deleting a message:
  - [Chat.jsx:135-139](file://src/components/Chat.jsx#L135-L139)
- Uploading an attachment:
  - [Chat.jsx:120-128](file://src/components/Chat.jsx#L120-L128)
- Discovering class teachers:
  - [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)

**Section sources**
- [Chat.jsx:50-139](file://src/components/Chat.jsx#L50-L139)
- [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)

## Dependency Analysis
The following diagram shows how components depend on each other and on Supabase.

```mermaid
graph LR
Page["app/(student)/chat/page.jsx"] --> StudentChat["src/components/StudentChat.jsx"]
StudentChat --> ChatUI["src/components/Chat.jsx"]
ChatUI --> ChatAPI["src/utils/chatApi.js"]
ChatAPI --> Supabase["src/supabaseClient.js"]
Supabase --> DB["Supabase DB"]
Supabase --> Storage["Supabase Storage"]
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

## Performance Considerations
- Pagination and limits:
  - listConversations caps results at 200 rows.
  - getMessages caps results at 500 rows.
- Polling intervals:
  - Conversation list refreshes every 10 seconds.
  - Active thread messages refresh every 5 seconds.
- Large message histories:
  - Consider implementing cursor-based pagination or infinite scroll to avoid loading 500 messages at once.
  - Replace polling with Supabase real-time subscriptions to reduce network overhead and improve responsiveness.
- Attachment handling:
  - Enforce 2 MB limit client-side to prevent unnecessary uploads.
  - Consider compressing images before upload to reduce bandwidth.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and strategies:
- Concurrent conversation creation:
  - openConversation retries fetching the existing record on insert error to handle race conditions.
- Network or permission errors:
  - All API functions throw errors caught by the UI and displayed via toast notifications.
- File upload failures:
  - Size validation occurs before upload; storage errors are surfaced to the user.
- Soft-deleted messages:
  - Deleted messages clear body and attachment fields; UI renders a placeholder indicating deletion.

Operational references:
- [chatApi.js:46-52](file://src/utils/chatApi.js#L46-L52)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [Chat.jsx:120-128](file://src/components/Chat.jsx#L120-L128)
- [Chat.jsx:135-139](file://src/components/Chat.jsx#L135-L139)

**Section sources**
- [chatApi.js:46-52](file://src/utils/chatApi.js#L46-L52)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [Chat.jsx:120-128](file://src/components/Chat.jsx#L120-L128)
- [Chat.jsx:135-139](file://src/components/Chat.jsx#L135-L139)

## Conclusion
The chat system provides a robust, reusable interface for parent-school communication with clear separation between UI and data layers. It integrates tightly with Supabase for data persistence and storage, supports soft deletes, edits, replies, and file attachments within a 2 MB limit. While currently relying on polling for updates, the design allows straightforward migration to real-time subscriptions. Proper error handling and concurrency safeguards make it resilient in multi-tab scenarios.

[No sources needed since this section summarizes without analyzing specific files]