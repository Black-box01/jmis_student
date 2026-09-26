# Real-time Chat System

<cite>
**Referenced Files in This Document**
- [Chat.jsx](file://src/components/Chat.jsx)
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
- [chatApi.js](file://src/utils/chatApi.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [page.jsx](file://app/(student)/chat/page.jsx)
- [Chat.css](file://src/styles/Chat.css)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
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
This document explains the real-time chat system that enables communication between students and teachers (and school admin/office). It covers the architecture of the shared Chat component, the student-specific StudentChat wrapper, message formatting, conversation management, file attachments, API interactions with Supabase, and current real-time update behavior. It also provides guidance on scalability, error handling, and performance strategies for large histories and concurrent conversations.

## Project Structure
The chat feature is implemented as a reusable UI component integrated into the student portal:
- The route mounts the student chat page.
- The student shell provides session context and navigation.
- The shared Chat component renders the conversation list, thread view, composer, and actions.
- The chatApi utility handles all data operations against Supabase tables and storage.
- Styling is centralized in a dedicated CSS file.

```mermaid
graph TB
A["Route: app/(student)/chat/page.jsx"] --> B["Component: src/components/StudentChat.jsx"]
B --> C["Shared UI: src/components/Chat.jsx"]
C --> D["API Layer: src/utils/chatApi.js"]
D --> E["Supabase Client: src/supabaseClient.js"]
C --> F["Styles: src/styles/Chat.css"]
B --> G["Session Context: src/components/StudentShell.jsx"]
G --> H["Student Scope: src/utils/studentScope.js"]
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Core Components
- Chat.jsx: Shared, reusable chat UI used by multiple portals. Manages conversation list, active thread, messages, reply-to, edit/delete, attachment upload, and sending flow. Uses polling to refresh messages and conversation list.
- StudentChat.jsx: Student-specific wrapper that supplies identity, contact discovery (school office and class teachers), and peer display labels.
- chatApi.js: Data layer for conversations and messages, including openConversation, listConversations, getMessages, sendMessage, editMessage, deleteMessage, uploadAttachment, and findClassTeachers.
- supabaseClient.js: Supabase client initialization using environment variables.
- StudentShell.jsx and studentScope.js: Provide authenticated student context and session lifecycle.

Key responsibilities:
- Conversation management: create/open, list, and select threads.
- Message lifecycle: send, edit, delete, reply-to quoting, attachment handling.
- Contact discovery: resolve class teachers and school admin contacts.
- UI state: loading states, scroll-to-bottom, day separators, responsive layout.

**Section sources**
- [Chat.jsx:33-118](file://src/components/Chat.jsx#L33-L118)
- [StudentChat.jsx:11-47](file://src/components/StudentChat.jsx#L11-L47)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:48-136](file://src/components/StudentShell.jsx#L48-L136)
- [studentScope.js:20-115](file://src/utils/studentScope.js#L20-L115)

## Architecture Overview
The chat system follows a layered architecture:
- Presentation layer: React components render the UI and manage local state.
- Data layer: chatApi encapsulates all Supabase queries and storage operations.
- Infrastructure: Supabase client connects to the database and storage bucket.

Real-time updates are currently implemented via periodic polling rather than live subscriptions.

```mermaid
sequenceDiagram
participant U as "User"
participant P as "StudentChat.jsx"
participant C as "Chat.jsx"
participant API as "chatApi.js"
participant S as "Supabase Client"
U->>P : Open chat page
P->>C : Render with me, listFilter, loadContacts, getPeer
C->>API : listConversations(filter)
API->>S : SELECT conversations
S-->>API : Conversations
API-->>C : Conversations
C->>C : Poll every 10s to refresh list
U->>C : Select conversation
C->>API : openConversation(contact)
API->>S : INSERT or SELECT conversation
S-->>API : Conversation
API-->>C : Conversation
U->>C : Send message (+ optional attachment)
C->>API : uploadAttachment(convId, file) (if any)
API->>S : Storage upload + public URL
S-->>API : {url,name,mime,size}
C->>API : sendMessage({conversationId, me, body, attachment, replyToId})
API->>S : INSERT message + UPDATE conversation updated_at
S-->>API : Message
API-->>C : Message
C->>C : Refresh messages (poll)
```

**Diagram sources**
- [StudentChat.jsx:21-47](file://src/components/StudentChat.jsx#L21-L47)
- [Chat.jsx:50-118](file://src/components/Chat.jsx#L50-L118)
- [chatApi.js:29-97](file://src/utils/chatApi.js#L29-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Chat.jsx: Shared Chat UI
Responsibilities:
- Loads and polls conversation list.
- Opens a new conversation thread if needed.
- Loads messages for the active conversation and polls for updates.
- Handles composing messages, replying to specific messages, editing/deleting own messages, copying text, and attaching files.
- Renders day separators, sender names, quoted replies, and attachment previews.

Data flow highlights:
- Conversation list polling interval ensures recent changes appear without explicit real-time channels.
- Message list polling per active conversation keeps the thread fresh.
- Attachment upload enforces size limits and returns metadata for inclusion in the message.

Error handling:
- Network errors are caught and surfaced via toast notifications.
- Concurrent conversation creation is handled by refetching after insert conflicts.

Performance considerations:
- Limits: conversation list capped at 200; message history limited to 500 per thread.
- Debouncing or virtualization could be added for very large histories.

```mermaid
flowchart TD
Start(["Open Chat"]) --> LoadConvs["Load & poll conversations"]
LoadConvs --> SelectConv{"Select conversation?"}
SelectConv -- No --> Idle["Idle / Search / New Chat"]
SelectConv -- Yes --> OpenThread["openConversation()"]
OpenThread --> LoadMsgs["Load messages for thread"]
LoadMsgs --> PollMsgs["Poll messages every 5s"]
PollMsgs --> Compose{"Send/Edit/Delete/Reply?"}
Compose -- Send --> Upload{"Has attachment?"}
Upload -- Yes --> DoUpload["uploadAttachment()"]
Upload -- No --> SendMsg["sendMessage()"]
DoUpload --> SendMsg
SendMsg --> Refresh["Refresh messages & list"]
Compose -- Edit/Delete --> UpdateLocal["Update local state"]
UpdateLocal --> Refresh
Refresh --> PollMsgs
```

**Diagram sources**
- [Chat.jsx:50-78](file://src/components/Chat.jsx#L50-L78)
- [Chat.jsx:85-118](file://src/components/Chat.jsx#L85-L118)
- [chatApi.js:29-97](file://src/utils/chatApi.js#L29-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

**Section sources**
- [Chat.jsx:33-118](file://src/components/Chat.jsx#L33-L118)
- [Chat.jsx:120-169](file://src/components/Chat.jsx#L120-L169)
- [Chat.jsx:171-328](file://src/components/Chat.jsx#L171-L328)

### StudentChat.jsx: Student-Specific Wrapper
Responsibilities:
- Provides student identity object (side, key, name).
- Builds a filter to scope conversations to the current student.
- Discovers contacts: school admin/office plus class teachers from the student’s class.
- Maps conversation metadata to user-friendly titles/subtitles.

Integration points:
- Consumes chatApi.findClassTeachers to populate teacher contacts.
- Injects configuration into the shared Chat component.

**Section sources**
- [StudentChat.jsx:11-47](file://src/components/StudentChat.jsx#L11-L47)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

### chatApi.js: Data Layer
Key functions:
- openConversation: Ensures a unique pair_key per student-school side; creates if missing.
- listConversations: Filters by student, teacher, or admin scope; orders by updated_at; caps results.
- getMessages: Retrieves ordered messages for a conversation with a hard cap.
- sendMessage: Inserts a message and updates conversation timestamp.
- editMessage/deleteMessage: Soft-delete by clearing content and marking deleted.
- uploadAttachment: Validates size, uploads to storage bucket, returns public URL and metadata.
- findClassTeachers: Resolves teachers assigned to a class via assignments or fallback column.

Data model references:
- Tables referenced: jmis_chat_conversations, jmis_chat_messages, jmis_staff_assignments, jmis_staff.
- Storage bucket: passport under prefix chat/.

Error handling:
- Throws errors on DB/storage failures; callers surface via toast.
- Handles concurrent conversation creation by refetching after insert conflict.

**Section sources**
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

### Session and Routing
- Route: app/(student)/chat/page.jsx renders the StudentChat component.
- StudentShell.jsx manages authentication state, redirects, and provides context to child pages.
- studentScope.js implements a lightweight session stored in localStorage and cross-tab synchronization via events.

**Section sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentShell.jsx:48-136](file://src/components/StudentShell.jsx#L48-L136)
- [studentScope.js:20-115](file://src/utils/studentScope.js#L20-L115)

## Dependency Analysis
High-level dependencies:
- StudentChat depends on Chat and chatApi.
- Chat depends on chatApi for all data operations and uses Supabase indirectly through chatApi.
- chatApi depends on supabaseClient for DB and storage access.
- StudentShell provides session context consumed by StudentChat.

```mermaid
graph LR
StudentChat["StudentChat.jsx"] --> Chat["Chat.jsx"]
Chat --> chatApi["chatApi.js"]
chatApi --> supabaseClient["supabaseClient.js"]
StudentChat --> StudentShell["StudentShell.jsx"]
StudentShell --> studentScope["studentScope.js"]
```

**Diagram sources**
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Performance Considerations
Current implementation characteristics:
- Polling-based updates:
  - Conversation list refreshed every 10 seconds.
  - Active conversation messages refreshed every 5 seconds.
- Hard limits:
  - Conversation list limited to 200 entries.
  - Message history limited to 500 per thread.
- Attachment size limit enforced client-side and server-side (2 MB).

Optimization recommendations:
- Replace polling with Supabase real-time subscriptions for instant updates and reduced network overhead.
- Implement pagination or infinite scrolling for message history beyond 500 items.
- Virtualize message lists for very long conversations to reduce DOM size.
- Debounce rapid edits and minimize re-renders by memoizing derived data.
- Cache conversation metadata and avoid redundant lookups.
- Use optimistic UI updates for send/edit/delete with rollback on failure.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Messages not appearing immediately:
  - Confirm polling intervals are running; check browser console for errors.
  - Verify conversation updated_at is being refreshed on send.
- Attachment upload fails:
  - Check file size against the 2 MB limit.
  - Ensure Supabase storage bucket and policies allow uploads and public URLs.
- Cannot open conversation:
  - Inspect pair_key uniqueness and ensure required fields are provided.
  - Handle concurrent creation race conditions by refetching.
- Network connectivity issues:
  - Errors are thrown by Supabase calls; catch and show user-friendly toasts.
  - Add retry logic for transient failures if needed.

Operational checks:
- Validate environment variables for Supabase URL and anon key.
- Confirm table schemas exist and match expected columns referenced in chatApi.

**Section sources**
- [Chat.jsx:50-118](file://src/components/Chat.jsx#L50-L118)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Conclusion
The chat system provides a robust, reusable messaging interface for student-teacher communication with clear separation of concerns: UI in Chat.jsx, student-specific configuration in StudentChat.jsx, and data operations in chatApi.js. Real-time updates are currently achieved via polling; upgrading to Supabase real-time subscriptions will improve responsiveness and efficiency. With additional optimizations like pagination, virtualization, and optimistic updates, the system can scale to handle large histories and many concurrent conversations while maintaining a smooth user experience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Message Formatting and UX Details
- Day separators group messages by date with friendly labels (“Today”, “Yesterday”, formatted dates).
- Own vs. other-side bubbles visually distinguish sender roles.
- Reply-to shows a quoted snippet of the original message.
- Attachments render inline images or file links with size hints.
- Composer auto-expands up to a max height; Enter sends; Shift+Enter adds newline.

**Section sources**
- [Chat.jsx:24-31](file://src/components/Chat.jsx#L24-L31)
- [Chat.jsx:227-298](file://src/components/Chat.jsx#L227-L298)
- [Chat.css:71-136](file://src/styles/Chat.css#L71-L136)

### Conversation Management Patterns
- Unique pairing via pair_key ensures one thread per student-school side.
- Opening a conversation creates it if missing; otherwise returns existing.
- Sending a message updates conversation timestamp to keep it at the top of the list.

**Section sources**
- [chatApi.js:24-54](file://src/utils/chatApi.js#L24-L54)
- [chatApi.js:78-97](file://src/utils/chatApi.js#L78-L97)

### File Attachment Capabilities
- Enforced size limit (2 MB).
- Uploaded to a dedicated storage bucket under a chat prefix.
- Public URL returned and stored alongside message metadata.

**Section sources**
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [Chat.jsx:120-128](file://src/components/Chat.jsx#L120-L128)

### Real-time Updates: Current State and Future Work
- Current: Polling-based refresh for both conversation list and active thread messages.
- Future: Implement Supabase real-time subscriptions to push updates instantly across clients.

**Section sources**
- [Chat.jsx:55-78](file://src/components/Chat.jsx#L55-L78)

### Scalability Considerations
- Limits protect performance: 200 conversations, 500 messages per thread.
- For high concurrency:
  - Use real-time subscriptions to eliminate polling overhead.
  - Paginate message history and implement virtualized rendering.
  - Batch updates and debounce frequent edits.
  - Consider server-side rate limiting and caching layers.

[No sources needed since this section provides general guidance]