# Chat Components Architecture

<cite>
**Referenced Files in This Document**
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
- [Chat.jsx](file://src/components/Chat.jsx)
- [chatApi.js](file://src/utils/chatApi.js)
- [page.jsx](file://app/(student)/chat/page.jsx)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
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

## Introduction
This document explains the chat UI architecture for the student portal, focusing on how the StudentChat wrapper and the shared Chat component collaborate to provide a secure parent-to-school messaging experience. It covers:
- The composition pattern between StudentChat and Chat
- Props interface design and state management strategies
- Contact discovery for school administrators and class teachers
- Conversation peer resolution logic and user identity handling
- Responsive chat interfaces, message formatting, and real-time updates integration
- Lifecycle management, performance optimization for large histories, and accessibility considerations

## Project Structure
The chat feature is implemented as a Next.js client route that renders the StudentChat component, which in turn composes the reusable Chat component. Data operations are centralized in a utility module that communicates with Supabase. Styles are provided by a dedicated CSS file.

```mermaid
graph TB
Route["app/(student)/chat/page.jsx"] --> StudentChat["src/components/StudentChat.jsx"]
StudentChat --> ChatComp["src/components/Chat.jsx"]
ChatComp --> API["src/utils/chatApi.js"]
StudentChat --> ShellCtx["src/components/StudentShell.jsx (context)"]
ChatComp --> Styles["src/styles/Chat.css"]
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

**Section sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

## Core Components
- StudentChat: A thin wrapper that provides student context, constructs the current user identity, filters conversations by student, discovers contacts (school office and class teachers), and resolves conversation peers. It delegates all rendering and interaction to Chat.
- Chat: A reusable, self-contained chat surface that manages conversation lists, active thread, messages, composer state, contact picker modal, attachments, editing/deleting messages, and real-time polling.

Key responsibilities:
- StudentChat: Context injection, identity construction, contact discovery, peer resolution, props delegation.
- Chat: UI orchestration, local state, data fetching, real-time polling, attachment handling, message actions.

**Section sources**
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)

## Architecture Overview
The system follows a composition pattern where StudentChat configures Chat via props. Chat encapsulates all UI and state logic, while chatApi centralizes data access. StudentShell supplies the authenticated student context consumed by StudentChat.

```mermaid
sequenceDiagram
participant User as "User"
participant Route as "chat/page.jsx"
participant StudentChat as "StudentChat.jsx"
participant Chat as "Chat.jsx"
participant API as "chatApi.js"
participant DB as "Supabase"
User->>Route : Navigate to /chat
Route->>StudentChat : Render
StudentChat->>StudentChat : Build me, listFilter, loadContacts, getPeer
StudentChat->>Chat : Render with props
Chat->>API : listConversations(listFilter)
API->>DB : Query conversations
DB-->>API : Conversations
API-->>Chat : Conversations
Chat->>Chat : Poll every 10s
User->>Chat : Open new chat
Chat->>StudentChat : loadContacts()
StudentChat->>API : findClassTeachers(class)
API->>DB : Resolve teachers
DB-->>API : Teachers
API-->>StudentChat : Teachers
StudentChat-->>Chat : Contacts + Office
Chat->>API : openConversation(contact)
API->>DB : Create or fetch conversation
DB-->>API : Conversation
API-->>Chat : Conversation
Chat->>API : getMessages(conversationId)
API->>DB : Query messages
DB-->>API : Messages
API-->>Chat : Messages
Chat->>Chat : Poll messages every 5s
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

## Detailed Component Analysis

### StudentChat Component
Role:
- Provides student context from StudentShell’s context.
- Builds the current user identity object used across messages.
- Filters conversation lists to the current student.
- Discovers contacts: always includes the School Admin/Office; adds class teachers resolved by class.
- Resolves conversation peers for display in the list and thread header.

Props passed to Chat:
- me: { side: "student", key: `student:${id}`, name }
- listFilter: { studentId }
- loadContacts: async function returning contacts array
- getPeer: function mapping conversation to { title, subtitle }
- placeholder: string for composer

Implementation highlights:
- Identity memoization ensures stable references for React hooks.
- Contact loading returns a combined list of admin and teacher contacts.
- Peer resolution maps conversation metadata to readable titles/subtitles.

```mermaid
flowchart TD
Start(["StudentChat render"]) --> GetScope["Read student from context"]
GetScope --> BuildMe["Build me = { side:'student', key:`student:${id}`, name }"]
BuildMe --> BuildFilter["Build listFilter = { studentId }"]
BuildFilter --> LoadContacts["loadContacts(): office + findClassTeachers(class)"]
LoadContacts --> GetPeer["getPeer(conv): map to title/subtitle"]
GetPeer --> RenderChat["Render <Chat me listFilter loadContacts getPeer placeholder />"]
```

**Diagram sources**
- [StudentChat.jsx:11-48](file://src/components/StudentChat.jsx#L11-L48)

**Section sources**
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)

### Chat Component
Responsibilities:
- Manages local state for conversations, active thread, messages, search filter, composer text, reply target, edit mode, pending uploads, sending status, and contact picker modal.
- Loads conversations and messages, polls for updates, handles sending/editing/deleting messages, and supports attachments.
- Renders a responsive two-pane layout with sidebar list and thread view, plus a modal for contact selection.

State model:
- convs: conversation list
- active: selected conversation
- msgs: message list for active thread
- loadingMsgs: loading indicator for messages
- filter: conversation list search query
- text: composer input
- replyTo: quoted message reference
- editId/editText: inline editing state
- pending: upload progress/result
- sending: send-in-progress flag
- picker: contact picker modal state

Data flow:
- listConversations(listFilter) populates conversation list; periodic refresh every 10 seconds.
- getMessages(conversationId) loads up to 500 messages; periodic refresh every 5 seconds when a thread is open.
- sendMessage posts a new message and refreshes both messages and conversation list.
- editMessage and deleteMessage update local state optimistically and call APIs.
- uploadAttachment enforces size limits and stores files in storage, returning URL/metadata.

UI features:
- Searchable conversation list with badges indicating admin vs teacher.
- Thread header with back navigation and peer info.
- Message bubbles with day separators, sender names, quotes, timestamps, edit indicators, and action buttons (reply, copy, edit, delete).
- Composer with auto-growing textarea, attachment button, reply bar, and send button.
- Contact picker modal with search and icons per contact kind.

Real-time updates:
- Polling-based approach using setInterval for both conversation list and messages.
- Cleanup intervals on unmount or dependency changes.

Accessibility considerations:
- Buttons include descriptive titles for actions like Reply, Copy, Edit, Delete.
- Images use alt attributes; links use rel="noopener noreferrer".
- Modal overlay closes on background click; inputs have placeholders and labels through aria-like semantics.

Responsive behavior:
- On small screens, the sidebar is shown first; opening a thread hides the sidebar and shows the thread pane with a back button.

```mermaid
classDiagram
class Chat {
+state convs
+state active
+state msgs
+state loadingMsgs
+state filter
+state text
+state replyTo
+state editId
+state editText
+state pending
+state sending
+state picker
+loadConvs()
+loadMsgs(convId)
+openThread(c)
+pickContact()
+onSend()
+onPickFile(e)
+onEditSave(id)
+onDelete(id)
+renderAttachment(m)
}
class StudentChat {
+me
+listFilter
+loadContacts()
+getPeer(conv)
}
class chatApi {
+listConversations(filter)
+getMessages(conversationId)
+sendMessage(params)
+editMessage(id, body)
+deleteMessage(id)
+uploadAttachment(conversationId, file)
+findClassTeachers(className)
+openConversation(c)
}
StudentChat --> Chat : "renders with props"
Chat --> chatApi : "data operations"
```

**Diagram sources**
- [Chat.jsx:33-327](file://src/components/Chat.jsx#L33-L327)
- [StudentChat.jsx:11-48](file://src/components/StudentChat.jsx#L11-L48)
- [chatApi.js:29-152](file://src/utils/chatApi.js#L29-L152)

**Section sources**
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

### Contact Discovery Mechanism
For students/parents:
- Always includes the School Admin/Office as a contact.
- Resolves class teachers by class using findClassTeachers, which queries staff assignments and falls back to class_assigned column if needed.

For school administrators and class teachers:
- The same Chat component can be reused by other portals with different listFilter values (e.g., teacherStaffId or adminAll).
- The props contract allows injecting custom loadContacts implementations tailored to each role.

```mermaid
flowchart TD
Start(["Open New Chat"]) --> Picker["Show contact picker modal"]
Picker --> Load["loadContacts()"]
Load --> Office["Add 'School Admin/Office'"]
Load --> Teachers["findClassTeachers(student.class)"]
Teachers --> Combine["Combine contacts"]
Combine --> Filter["Client-side search"]
Filter --> Select["Select contact -> openConversation"]
```

**Diagram sources**
- [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)
- [Chat.jsx:94-101](file://src/components/Chat.jsx#L94-L101)

**Section sources**
- [StudentChat.jsx:21-39](file://src/components/StudentChat.jsx#L21-L39)
- [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

### Conversation Peer Resolution Logic
- getPeer maps a conversation to a human-readable title and subtitle for list and header display.
- For admin conversations, it uses the stored label or defaults to “School Admin/Office”.
- For teacher conversations, it uses the stored label or defaults to “Class Teacher”.

This abstraction decouples Chat from role-specific labeling and lets StudentChat control presentation.

**Section sources**
- [StudentChat.jsx:41-44](file://src/components/StudentChat.jsx#L41-L44)
- [Chat.jsx:196-205](file://src/components/Chat.jsx#L196-L205)

### User Identity Handling
- Identity is constructed per session and injected into Chat via me.
- me contains side ("student"), key (`student:${id}`), and name.
- Messages carry sender_side, sender_key, and sender_name so Chat can determine ownership and display sender names appropriately.
- Students authenticate via the student portal session managed by StudentShell and studentScope utilities; identity is not tied to an email/password account.

**Section sources**
- [StudentChat.jsx:15-18](file://src/components/StudentChat.jsx#L15-L18)
- [chatApi.js:78-96](file://src/utils/chatApi.js#L78-L96)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)

### Message Formatting and Interaction
- Messages support plain text bodies, optional attachments (images and files), and reply quoting.
- Deleted messages are soft-deleted and visually indicated.
- Users can edit their own messages and see an “edited” indicator.
- Attachments are displayed inline for images and as clickable links for other types, with size hints.

**Section sources**
- [Chat.jsx:160-169](file://src/components/Chat.jsx#L160-L169)
- [Chat.jsx:229-274](file://src/components/Chat.jsx#L229-L274)
- [chatApi.js:99-127](file://src/utils/chatApi.js#L99-L127)

### Real-Time Updates Integration
- Conversation list is polled every 10 seconds.
- Active thread messages are polled every 5 seconds.
- Intervals are cleaned up on unmount or dependency changes to avoid leaks.

```mermaid
flowchart TD
Init(["Mount Chat"]) --> ListPoll["Set interval: listConvs every 10s"]
Init --> ThreadPoll["When active: set interval: getMessages every 5s"]
ListPoll --> UpdateList["Update convs state"]
ThreadPoll --> UpdateMsgs["Update msgs state"]
UpdateList --> Render["Re-render list"]
UpdateMsgs --> Scroll["Auto-scroll to bottom"]
```

**Diagram sources**
- [Chat.jsx:50-60](file://src/components/Chat.jsx#L50-L60)
- [Chat.jsx:68-78](file://src/components/Chat.jsx#L68-L78)
- [Chat.jsx:80-83](file://src/components/Chat.jsx#L80-L83)

**Section sources**
- [Chat.jsx:50-60](file://src/components/Chat.jsx#L50-L60)
- [Chat.jsx:68-83](file://src/components/Chat.jsx#L68-L83)

### Responsive Chat Interfaces
- Desktop: Two-pane layout with sidebar and thread.
- Mobile: Single-pane layout; sidebar shown first, thread shown after selection with a back button.
- CSS variables integrate with the app’s theme including dark mode.

```mermaid
flowchart TD
Viewport["Viewport width"] --> |>= 760px| TwoPane["Sidebar + Thread visible"]
Viewport --> |< 760px| OnePane["Sidebar only until thread opened"]
OnePane --> OpenThread["Open thread -> show thread pane"]
OpenThread --> Back["Back button -> return to sidebar"]
```

**Diagram sources**
- [Chat.css:168-176](file://src/styles/Chat.css#L168-L176)

**Section sources**
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)

### Component Composition Pattern and Props Interface
Composition:
- StudentChat composes Chat by providing role-specific configuration via props.
- Chat remains generic and reusable across roles by relying on these props.

Props interface:
- me: { side, key, name }
- listFilter: object with role-specific keys (e.g., studentId, teacherStaffId, adminAll)
- loadContacts: async () => contact[]
- getPeer: (conv) => { title, subtitle }
- placeholder: string

This design enables:
- Role-based contact discovery without modifying Chat.
- Flexible peer labeling independent of data structure.
- Clear separation of concerns between context/provider and UI.

**Section sources**
- [Chat.jsx:15-21](file://src/components/Chat.jsx#L15-L21)
- [StudentChat.jsx:11-48](file://src/components/StudentChat.jsx#L11-L48)

### State Management Strategies
- Local state in Chat for UI interactions and temporary data.
- Memoized values (useMemo) for derived data such as me, listFilter, visibleConvs, filteredContacts, and byId lookup table.
- Callbacks (useCallback) for stable function references to avoid unnecessary re-renders.
- Refs for DOM elements (scroll container, file input, textarea) to manage focus and scrolling.

**Section sources**
- [Chat.jsx:33-49](file://src/components/Chat.jsx#L33-L49)
- [Chat.jsx:146-158](file://src/components/Chat.jsx#L146-L158)

### Lifecycle Management
- Effects initialize data loading and polling intervals.
- Cleanup functions clear intervals and flags to prevent memory leaks.
- Conditional rendering based on active conversation and loading states.

**Section sources**
- [Chat.jsx:50-60](file://src/components/Chat.jsx#L50-L60)
- [Chat.jsx:68-83](file://src/components/Chat.jsx#L68-L83)

## Dependency Analysis
The components and utilities form a layered architecture:
- Route layer: Next.js page renders StudentChat.
- Presentation layer: StudentChat configures Chat; Chat renders UI.
- Data layer: chatApi abstracts Supabase operations.
- Styling layer: Chat.css defines responsive and themed styles.

```mermaid
graph LR
Page["app/(student)/chat/page.jsx"] --> SChat["src/components/StudentChat.jsx"]
SChat --> Cmp["src/components/Chat.jsx"]
Cmp --> Util["src/utils/chatApi.js"]
Cmp --> CSS["src/styles/Chat.css"]
SChat --> Ctx["src/components/StudentShell.jsx (context)"]
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

**Section sources**
- [page.jsx:1-8](file://app/(student)/chat/page.jsx#L1-L8)
- [StudentChat.jsx:1-49](file://src/components/StudentChat.jsx#L1-L49)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

## Performance Considerations
- Large message histories: getMessages caps at 500 rows; consider pagination or virtualization for very long threads.
- Polling frequency: 10s for list, 5s for messages; tune based on expected activity and server load.
- Memoization: useMemo for derived lists and lookup tables reduces recomputation.
- Attachment size limit: enforced at 2 MB to prevent heavy payloads.
- Image lazy loading: images use loading="lazy" to defer offscreen images.
- Avoid unnecessary re-renders: stable callbacks and refs minimize work.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No conversations appear: verify listFilter is correct and that the student has existing threads; check network errors in console.
- Cannot open a new chat: ensure loadContacts resolves successfully; confirm findClassTeachers returns teachers for the student’s class.
- Messages do not update: confirm polling intervals are running; check for stale active conversation id.
- Attachment upload fails: verify file size under 2 MB and storage permissions; inspect toast error messages.
- Editing/deleting messages fails: check API responses and toast notifications; ensure the message belongs to the current user.

Operational tips:
- Use browser dev tools to inspect Supabase requests and storage operations.
- Validate that the student session is valid; invalid sessions redirect to login.

**Section sources**
- [Chat.jsx:50-66](file://src/components/Chat.jsx#L50-L66)
- [Chat.jsx:94-128](file://src/components/Chat.jsx#L94-L128)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)

## Conclusion
The chat UI architecture cleanly separates context provisioning from UI logic. StudentChat provides student-specific identity, filtering, and contact discovery, while Chat encapsulates the full messaging experience. The design leverages a props-driven composition pattern, robust local state management, and polling-based real-time updates. With responsive styling and thoughtful accessibility practices, the system delivers a reliable, scalable chat interface suitable for parents communicating with school administrators and class teachers.

[No sources needed since this section summarizes without analyzing specific files]