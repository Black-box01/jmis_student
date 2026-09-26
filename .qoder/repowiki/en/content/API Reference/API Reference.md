# API Reference

<cite>
**Referenced Files in This Document**
- [chatApi.js](file://src/utils/chatApi.js)
- [auditLog.js](file://src/api/auditLog.js)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [authUtils.js](file://src/utils/authUtils.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [Chat.jsx](file://src/components/Chat.jsx)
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
This document provides an API reference for the internal utilities and external service integrations used by the student portal:
- Chat data layer (Supabase-backed chat conversations, messages, and attachments)
- Audit logging utility for tracking user actions and system events
- Email notification service that sends automated emails via a Next.js API route
It also covers authentication helpers, error handling patterns, rate limiting considerations, retry strategies, and guidance on versioning and migration practices.

## Project Structure
The relevant modules are organized as follows:
- src/utils/chatApi.js: Shared chat data layer over Supabase tables and storage
- src/api/auditLog.js: Fire-and-forget audit logger
- src/api/emailNotificationService.js: Email sender using a Next.js API route
- src/utils/authUtils.js: Role-based helpers for admin/teacher/dev access
- src/supabaseClient.js: Supabase client configuration
- src/components/Chat.jsx: UI that consumes the chat API

```mermaid
graph TB
subgraph "UI"
C["Chat.jsx"]
end
subgraph "Utilities"
A["chatApi.js"]
B["auditLog.js"]
E["emailNotificationService.js"]
U["authUtils.js"]
end
subgraph "Infrastructure"
S["supabaseClient.js"]
N["Next.js /api/send-email"]
end
C --> A
A --> S
B --> S
E --> N
U --> S
```

**Diagram sources**
- [Chat.jsx:10-13](file://src/components/Chat.jsx#L10-L13)
- [chatApi.js:11-15](file://src/utils/chatApi.js#L11-L15)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [Chat.jsx:10-13](file://src/components/Chat.jsx#L10-L13)
- [chatApi.js:11-15](file://src/utils/chatApi.js#L11-L15)
- [auditLog.js:1-42](file://src/api/auditLog.js#L1-L42)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
- Chat API (Supabase-backed):
  - Open conversation, list conversations, get messages, send/edit/delete messages, upload attachments, discover class teachers
- Audit Log:
  - Fire-and-forget insertion into audit logs with developer email exclusions
- Email Notification Service:
  - Resolve recipients from settings, POST to /api/send-email, return success or error details
- Authentication Helpers:
  - Fetch roles and provide role-checking functions

**Section sources**
- [chatApi.js:29-152](file://src/utils/chatApi.js#L29-L152)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [emailNotificationService.js:24-127](file://src/api/emailNotificationService.js#L24-L127)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)

## Architecture Overview
The application uses Supabase as the primary data store for chat and relies on a Next.js API route for outbound email delivery. The chat UI polls for updates and handles local state for composing, editing, replying, and attaching files. Audit logging is fire-and-forget to avoid blocking user flows.

```mermaid
sequenceDiagram
participant UI as "Chat.jsx"
participant CA as "chatApi.js"
participant SB as "Supabase Client"
participant ST as "Supabase Storage"
participant AL as "auditLog.js"
participant EM as "emailNotificationService.js"
participant API as "/api/send-email"
UI->>CA : openConversation(...)
CA->>SB : insert/select jmis_chat_conversations
SB-->>CA : conversation object
CA-->>UI : conversation
UI->>CA : sendMessage({conversationId, me, body, attachment})
alt has attachment
CA->>ST : upload(file)
ST-->>CA : {url, name, mime, size}
end
CA->>SB : insert jmis_chat_messages
SB-->>CA : message
CA-->>UI : message
UI->>EM : sendEmailNotification(subject, message, recipients?)
EM->>API : POST {subject, message, recipients}
API-->>EM : {success, messageId|error, details}
EM-->>UI : result
```

**Diagram sources**
- [Chat.jsx:85-118](file://src/components/Chat.jsx#L85-L118)
- [chatApi.js:29-97](file://src/utils/chatApi.js#L29-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

## Detailed Component Analysis

### Chat API (chatApi.js)
Purpose:
- Provide a shared data layer for parent/student-to-school chat across portals.
- Manage conversations, messages, attachments, and contact discovery.

Key operations and schemas:
- openConversation(c)
  - Input: c = { studentId, schoolType, teacherStaffId?, studentName?, studentClass?, schoolLabel? }
  - Behavior: Finds or creates a conversation keyed by pair_key; returns existing or newly inserted record
  - Error: Throws on insert errors after refetch attempt
  - Section sources: [chatApi.js:29-54](file://src/utils/chatApi.js#L29-L54)

- listConversations(filter)
  - Input: filter = { studentId?, teacherStaffId?, adminAll? }
  - Behavior: Returns up to 200 conversations ordered by updated_at desc
  - Error: Throws on query errors
  - Section sources: [chatApi.js:56-64](file://src/utils/chatApi.js#L56-L64)

- getMessages(conversationId)
  - Input: conversationId
  - Output: array of messages (up to 500), ordered by created_at asc
  - Error: Throws on query errors
  - Section sources: [chatApi.js:68-76](file://src/utils/chatApi.js#L68-L76)

- sendMessage({ conversationId, me, body, attachment, replyToId })
  - Input: me = { side, key, name }, optional attachment = { url, name, mime, size }
  - Behavior: Inserts message and updates conversation timestamp
  - Error: Throws on insert errors
  - Section sources: [chatApi.js:78-97](file://src/utils/chatApi.js#L78-L97)

- editMessage(id, body)
  - Behavior: Updates message body and sets edited_at
  - Error: Throws on update errors
  - Section sources: [chatApi.js:99-106](file://src/utils/chatApi.js#L99-L106)

- deleteMessage(id)
  - Behavior: Soft-deletes message by clearing content and marking deleted
  - Error: Throws on update errors
  - Section sources: [chatApi.js:108-114](file://src/utils/chatApi.js#L108-L114)

- uploadAttachment(conversationId, file)
  - Constraints: Max 2 MB per file
  - Behavior: Uploads to Supabase Storage bucket under chat/{conversationId}/... and returns public URL metadata
  - Error: Throws if file exceeds limit or upload fails
  - Section sources: [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

- findClassTeachers(className)
  - Behavior: Resolves staff responsible for a class via assignments or fallback column
  - Output: Array of { staffId, name }
  - Notes: Silently ignores failures to ensure robustness
  - Section sources: [chatApi.js:133-152](file://src/utils/chatApi.js#L133-L152)

Error handling patterns:
- Most methods throw underlying Supabase errors to callers.
- Attachment upload enforces size limits before network calls.
- Concurrent conversation creation is handled by refetching on conflict.

Usage examples (from codebase):
- Opening a conversation and setting active thread: [Chat.jsx:85-92](file://src/components/Chat.jsx#L85-L92)
- Sending a message with optional attachment: [Chat.jsx:108-118](file://src/components/Chat.jsx#L108-L118)
- Editing/deleting messages: [Chat.jsx:130-139](file://src/components/Chat.jsx#L130-L139)

Data model references:
- Conversations and messages are stored in Supabase tables referenced by the module (jmis_chat_conversations, jmis_chat_messages).
- Attachments are stored in Supabase Storage under a dedicated bucket and path prefix.

Rate limiting and retries:
- No built-in rate limiting or retry logic in this module.
- UI polling intervals exist for listing and message refresh; consider adding exponential backoff for production resilience.

Versioning and compatibility:
- The module exposes stable function names; changes should preserve input/output shapes to maintain backward compatibility.

```mermaid
flowchart TD
Start(["sendMessage"]) --> CheckAttach{"Has attachment?"}
CheckAttach --> |Yes| ValidateSize["Validate file size <= 2MB"]
ValidateSize --> |OK| Upload["Upload to storage"]
Upload --> InsertMsg["Insert message row"]
CheckAttach --> |No| InsertMsg
InsertMsg --> UpdateConv["Update conversation updated_at"]
UpdateConv --> ReturnMsg["Return message"]
ValidateSize --> |Too large| ThrowErr["Throw error"]
```

**Diagram sources**
- [chatApi.js:78-97](file://src/utils/chatApi.js#L78-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

**Section sources**
- [chatApi.js:29-152](file://src/utils/chatApi.js#L29-L152)
- [Chat.jsx:85-139](file://src/components/Chat.jsx#L85-L139)

### Audit Log API (auditLog.js)
Purpose:
- Record administrative and teacher actions without blocking user flows.

Function:
- logAction(supabase, entry)
  - Entry fields:
    - email (required): actor email
    - role (optional): 'admin' | 'teacher' | 'staff'
    - action (required): e.g., 'student_add', 'result_update'
    - targetTable (optional): table name affected
    - recordId (optional): stringified ID of affected record
    - details (optional): JSONB snapshot
  - Behavior: Inserts into jmis_auditlogs; never throws into user flows; excludes developer emails
  - Error handling: Logs warnings on failure; does not interrupt UI

Retention policies:
- Not implemented in this module; retention must be enforced at the database or infrastructure level.

Usage example:
- Call logAction(... ) in critical workflows where non-blocking audit is desired.

**Section sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

### Email Notification Service (emailNotificationService.js)
Purpose:
- Send automated notifications via a Next.js API route.

Functions:
- getEmailRecipients(supabase)
  - Reads adminEmail and additionalemails from jmis_settings
  - Returns array of recipient emails or null if none configured
  - Section sources: [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)

- getAdminEmail(supabase)
  - Returns first recipient or null
  - Section sources: [emailNotificationService.js:59-67](file://src/api/emailNotificationService.js#L59-L67)

- sendEmailNotification(supabase, subject, message, recipients?)
  - If recipients not provided, resolves from settings
  - POSTs to /api/send-email with { subject, message, recipients }
  - Returns:
    - Success: { success: true, messageId }
    - Failure: { success: false, error, details? }
  - Error handling: Catches exceptions and returns structured error objects
  - Section sources: [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

Template handling:
- Templates are not managed in this module; the caller composes the message string.

Delivery status tracking:
- On success, the response includes a messageId for downstream tracking.

Authentication and authorization:
- The service itself does not enforce auth; secure the /api/send-email endpoint server-side.

Rate limiting and retries:
- No built-in rate limiting or retry logic. Implement at the API route or add client-side retry/backoff if needed.

Example usage:
- Invoke sendEmailNotification(...) with subject/message and optional recipients; handle returned result for success or error.

**Section sources**
- [emailNotificationService.js:24-127](file://src/api/emailNotificationService.js#L24-L127)

### Authentication Utilities (authUtils.js)
Purpose:
- Provide role-based checks and fetch available roles from multiple tables.

Key exports:
- fetchAuthRoles(supabase): Fetches admin, teacher, secretary, and dev emails concurrently
- isAdmin(email, adminEmails), isTeacher(email, teacherEmails), isSecretary(email, secretaryEmails), isDev(email, devEmails)
- canTakeAttendance(email, roles), canManageStaffAttendance(email, roles)

Notes:
- Developer accounts are always treated as developers even if tables are missing.
- All queries use safe unwrapping to tolerate missing tables.

**Section sources**
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)

### Supabase Client (supabaseClient.js)
Purpose:
- Initialize the Supabase client using environment variables.

Configuration:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Dependency Analysis
- Chat.jsx depends on chatApi.js for all chat operations and renders UI around them.
- chatApi.js depends on supabaseClient.js for DB and storage access.
- auditLog.js depends on supabaseClient.js for writing audit records.
- emailNotificationService.js depends on a Next.js API route (/api/send-email) for sending emails.
- authUtils.js depends on supabaseClient.js to resolve roles.

```mermaid
graph LR
Chat["Chat.jsx"] --> ChatAPI["chatApi.js"]
ChatAPI --> Supabase["supabaseClient.js"]
Audit["auditLog.js"] --> Supabase
Email["emailNotificationService.js"] --> APIRoute["/api/send-email"]
Auth["authUtils.js"] --> Supabase
```

**Diagram sources**
- [Chat.jsx:10-13](file://src/components/Chat.jsx#L10-L13)
- [chatApi.js:11-15](file://src/utils/chatApi.js#L11-L15)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [emailNotificationService.js:92-102](file://src/api/emailNotificationService.js#L92-L102)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [Chat.jsx:10-13](file://src/components/Chat.jsx#L10-L13)
- [chatApi.js:11-15](file://src/utils/chatApi.js#L11-L15)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [emailNotificationService.js:92-102](file://src/api/emailNotificationService.js#L92-L102)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Performance Considerations
- Chat UI polling:
  - Conversation list polled every 10 seconds; messages polled every 5 seconds when a thread is active. Consider adaptive polling or real-time subscriptions to reduce load.
- Message retrieval limits:
  - Messages limited to 500 per call; implement pagination or cursor-based loading for long threads.
- Attachment size:
  - Enforced 2 MB limit; validate early to avoid unnecessary uploads.
- Audit logging:
  - Fire-and-forget design avoids UI latency but may drop logs under high load; monitor backend capacity.
- Email sending:
  - Network call to /api/send-email; consider queuing and retry with backoff for reliability.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and debugging techniques:
- Chat:
  - Errors thrown by chatApi.js propagate to UI; check browser console and toast messages for specifics.
  - Verify Supabase permissions for tables and storage bucket.
  - For concurrent conversation creation, the module refetches on conflict; persistent errors indicate upstream issues.
  - Section sources: [chatApi.js:46-52](file://src/utils/chatApi.js#L46-L52), [Chat.jsx:85-118](file://src/components/Chat.jsx#L85-L118)
- Audit Log:
  - Failures are logged as warnings; inspect console for “[audit]” messages.
  - Ensure developer emails are excluded intentionally.
  - Section sources: [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- Email Notifications:
  - If no recipients configured, the service warns and returns an error; verify jmis_settings entries.
  - Inspect console logs for request/response details and the /api/send-email endpoint’s behavior.
  - Section sources: [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- Authentication:
  - Role fetching uses Promise.allSettled to tolerate missing tables; check console for errors if role lists are empty.
  - Section sources: [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)

Error response formats:
- Chat API: Throws native errors from Supabase; callers should catch and display user-friendly messages.
- Email service: Returns { success: boolean, messageId?: string, error?: string, details?: any }.
- Audit log: Does not return values; logs warnings on failure.

[No additional sources beyond those cited above]

## Conclusion
This API reference documents the chat data layer, audit logging, and email notification service, including their inputs, outputs, error handling, and integration points. For production readiness, consider implementing:
- Rate limiting and retry/backoff for email and chat operations
- Real-time updates instead of polling for chat
- Centralized error reporting and metrics
- Clear API versioning strategy and deprecation policy for future evolution

[No sources needed since this section summarizes without analyzing specific files]