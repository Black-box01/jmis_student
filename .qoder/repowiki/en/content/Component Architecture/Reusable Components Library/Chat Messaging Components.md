# Chat Messaging Components

<cite>
**Referenced Files in This Document**
- [Chat.jsx](file://src/components/Chat.jsx)
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
- [chatApi.js](file://src/utils/chatApi.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [Chat.css](file://src/styles/Chat.css)
- [page.jsx](file://app/(student)/chat/page.jsx)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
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
This document explains the chat messaging components used by the student portal to communicate with school staff and administrators. It covers:
- The shared chat UI component and its student-specific wrapper
- Real-time-like behavior using polling against Supabase
- Conversation management, message formatting, attachments, and editing/deleting messages
- Props API for configuring chat behavior
- UI patterns for bubbles, timestamps, reply quotes, and file previews
- Integration examples and customization guidance

Note: The current implementation uses periodic polling rather than Supabase real-time subscriptions. See the Real-time section for details and recommendations.

## Project Structure
The chat feature is composed of a reusable chat surface, a student-specific integration layer, and a data access utility that communicates with Supabase.

```mermaid
graph TB
subgraph "App Routes"
Route["app/(student)/chat/page.jsx"]
end
subgraph "Components"
StudentChat["src/components/StudentChat.jsx"]
ChatUI["src/components/Chat.jsx"]
Shell["src/components/StudentShell.jsx"]
end
subgraph "Data Layer"
ChatAPI["src/utils/chatApi.js"]
Supabase["src/supabaseClient.js"]
end
subgraph "Styles"
CSS["src/styles/Chat.css"]
end
Route --> StudentChat
StudentChat --> ChatUI
ChatUI --> ChatAPI
ChatAPI --> Supabase
StudentChat --> Shell
ChatUI --> CSS
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

**Section sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

## Core Components
- Chat.jsx: Reusable chat UI with conversation list, thread view, composer, attachment handling, reply quoting, edit/delete, and search.
- StudentChat.jsx: Student-specific configuration that provides identity, contact discovery (school office + class teachers), and peer display labels.
- chatApi.js: Data layer for conversations and messages, plus file uploads via Supabase Storage.
- supabaseClient.js: Supabase client initialization from environment variables.
- Chat.css: Styling for chat shell, sidebar, threads, bubbles, composer, modal, and dark mode.

Key responsibilities:
- Chat.jsx owns UI state and orchestrates data operations through chatApi.js.
- StudentChat.jsx adapts the generic Chat.jsx to the student context.
- chatApi.js encapsulates all Supabase interactions and storage upload logic.

**Section sources**
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

## Architecture Overview
The chat system follows a layered architecture:
- Presentation layer: Chat.jsx renders the UI; StudentChat.jsx configures it for students.
- Data layer: chatApi.js performs queries and mutations against Supabase tables and uploads files to Supabase Storage.
- Client layer: supabaseClient.js initializes the Supabase client.

Real-time behavior:
- Conversations are polled every 10 seconds.
- Messages are fetched on open and then polled every 5 seconds.
- There are no active Supabase real-time subscriptions in the current codebase.

```mermaid
sequenceDiagram
participant U as "User"
participant SC as "StudentChat.jsx"
participant C as "Chat.jsx"
participant A as "chatApi.js"
participant S as "Supabase Client"
U->>SC : Open /chat route
SC->>C : Render <Chat me/listFilter/loadContacts/getPeer/>
C->>A : listConversations(filter)
A->>S : Query jmis_chat_conversations
S-->>A : Conversations[]
A-->>C : Conversations[]
C->>C : Poll listConversations every 10s
U->>C : Select conversation
C->>A : getMessages(conversationId)
A->>S : Query jmis_chat_messages
S-->>A : Messages[]
A-->>C : Messages[]
C->>C : Poll getMessages every 5s
U->>C : Type + Attach + Send
C->>A : uploadAttachment(conversationId, file)
A->>S : Upload to storage bucket
S-->>A : {url,name,mime,size}
C->>A : sendMessage({conversationId,me,body,attachment})
A->>S : Insert jmis_chat_messages
S-->>A : Message
A->>S : Update jmis_chat_conversations.updated_at
S-->>A : OK
A-->>C : Message
C->>C : Refresh messages & conversations
```

**Diagram sources**
- [StudentChat.jsx:11-47](file://src/components/StudentChat.jsx#L11-L47)
- [Chat.jsx:50-118](file://src/components/Chat.jsx#L50-L118)
- [chatApi.js:29-97](file://src/utils/chatApi.js#L29-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

## Detailed Component Analysis

### Chat.jsx
Responsibilities:
- Manages local state for conversations, active thread, messages, filters, composer, pending uploads, and reply/edit modes.
- Loads and polls conversations and messages.
- Handles sending messages, editing, deleting, copying text, replying to messages, and attaching files.
- Renders conversation list, thread header, message bubbles with day separators, timestamps, reply quotes, and action buttons.
- Provides a contacts picker modal for starting new chats.

Props API:
- me: Identity object with side, key, name.
- listFilter: Filter passed to listConversations ({ studentId } | { teacherStaffId } | { adminAll }).
- loadContacts: Async function returning available contacts for new chats.
- getPeer: Function mapping a conversation to { title, subtitle } for headers and list items.
- placeholder: Composer placeholder string.

Key behaviors:
- Conversation list search filters by peer title/subtitle.
- Auto-growing textarea for composing messages.
- File attachment validation (size limit enforced).
- Reply quoting shows quoted sender and content or attachment name.
- Edit mode inline within a bubble; delete soft-deletes and clears content.
- Time formatting and day separators (“Today”, “Yesterday”, formatted date).

Error handling:
- Uses toast notifications for errors during send, upload, edit, delete, and opening conversations.
- Graceful fallbacks when loading contacts or messages fail.

```mermaid
flowchart TD
Start(["onSend"]) --> CheckActive{"active && canSend?"}
CheckActive --> |No| End(["Exit"])
CheckActive --> |Yes| SetSending["setSending(true)"]
SetSending --> CallSend["sendMessage(...)"]
CallSend --> ClearState["Clear text/reply/pending/file input"]
ClearState --> Refresh["loadMsgs() + loadConvs()"]
Refresh --> SetIdle["setSending(false)"]
SetIdle --> End
```

**Diagram sources**
- [Chat.jsx:108-118](file://src/components/Chat.jsx#L108-L118)

**Section sources**
- [Chat.jsx:33-49](file://src/components/Chat.jsx#L33-L49)
- [Chat.jsx:50-83](file://src/components/Chat.jsx#L50-L83)
- [Chat.jsx:85-144](file://src/components/Chat.jsx#L85-L144)
- [Chat.jsx:146-169](file://src/components/Chat.jsx#L146-L169)
- [Chat.jsx:171-327](file://src/components/Chat.jsx#L171-L327)

### StudentChat.jsx
Responsibilities:
- Derives student identity from StudentContext.
- Builds listFilter for the student’s conversations.
- Provides loadContacts that returns the school office plus class teachers discovered via chatApi.findClassTeachers.
- Maps conversations to peer titles/subtitles for display.

Integration:
- Renders Chat.jsx with configured props and sets a default placeholder.

**Section sources**
- [StudentChat.jsx:11-47](file://src/components/StudentChat.jsx#L11-L47)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)

### chatApi.js
Responsibilities:
- Defines constants for attachment size limits and storage bucket/prefix.
- Provides helpers for formatting sizes and generating pair keys.
- Implements conversation CRUD and listing with filtering.
- Implements message retrieval, sending, editing, and deletion.
- Handles file uploads to Supabase Storage and returns metadata for embedding in messages.
- Discovers class teachers based on assignments or class_assigned column.

Important notes:
- All operations use the Supabase client exported from supabaseClient.js.
- Sending a message updates the conversation’s updated_at timestamp to keep lists fresh.

**Section sources**
- [chatApi.js:13-25](file://src/utils/chatApi.js#L13-L25)
- [chatApi.js:29-64](file://src/utils/chatApi.js#L29-L64)
- [chatApi.js:68-114](file://src/utils/chatApi.js#L68-L114)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

### supabaseClient.js
Responsibilities:
- Initializes the Supabase client using environment variables NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

### Styles (Chat.css)
Responsibilities:
- Defines layout for chat shell, sidebar, thread area, message bubbles, composer, and contacts modal.
- Supports dark mode via html[data-theme="dark"].
- Responsive behavior collapses to single-pane on small screens.

**Section sources**
- [Chat.css:7-177](file://src/styles/Chat.css#L7-L177)

## Dependency Analysis
High-level dependencies:
- page.jsx imports StudentChat.jsx to render the chat route.
- StudentChat.jsx depends on StudentShell.jsx context and chatApi.js for teacher discovery.
- Chat.jsx depends on chatApi.js for all data operations and uses react-icons for icons.
- chatApi.js depends on supabaseClient.js for database and storage access.

```mermaid
graph LR
Page["app/(student)/chat/page.jsx"] --> StudentChatComp["src/components/StudentChat.jsx"]
StudentChatComp --> ChatComp["src/components/Chat.jsx"]
ChatComp --> ChatAPI["src/utils/chatApi.js"]
ChatAPI --> SupabaseClient["src/supabaseClient.js"]
ChatComp --> CSS["src/styles/Chat.css"]
StudentChatComp --> Shell["src/components/StudentShell.jsx"]
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

**Section sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

## Performance Considerations
- Polling intervals:
  - Conversations list: every 10 seconds.
  - Messages: every 5 seconds while a thread is open.
- Recommendations:
  - Replace polling with Supabase real-time subscriptions to reduce server load and improve latency.
  - Debounce or throttle message polling if many tabs are open.
  - Paginate messages beyond 500 rows if needed.
  - Optimize image rendering with lazy loading and appropriate sizing.
  - Cache conversation list locally to avoid unnecessary re-renders.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Cannot send messages:
  - Ensure active conversation is selected and either text or an attachment is present.
  - Verify network connectivity and Supabase environment variables.
- Attachment upload fails:
  - Confirm file size does not exceed 2 MB.
  - Check Supabase Storage bucket permissions and CORS settings.
- Messages not updating:
  - Verify polling is running and no console errors occur.
  - If migrating to real-time, ensure channels are subscribed and RLS policies allow reads/writes.
- Contacts not appearing:
  - Ensure findClassTeachers returns results; verify staff assignment tables contain correct mappings.

**Section sources**
- [Chat.jsx:108-144](file://src/components/Chat.jsx#L108-L144)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

## Conclusion
The chat system provides a robust, reusable messaging interface tailored for student-to-school communication. It currently relies on polling for near-real-time updates and supports rich features like file attachments, reply quoting, editing, and deletion. To further enhance responsiveness and scalability, consider adopting Supabase real-time subscriptions and refining pagination and caching strategies.

[No sources needed since this section summarizes without analyzing specific files]