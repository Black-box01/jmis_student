# External Integrations

<cite>
**Referenced Files in This Document**
- [supabaseClient.js](file://src/supabaseClient.js)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [auditLog.js](file://src/api/auditLog.js)
- [chatApi.js](file://src/utils/chatApi.js)
- [authUtils.js](file://src/utils/authUtils.js)
- [next.config.mjs](file://next.config.mjs)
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
This document explains how the JMI School Student Portal integrates with external services, focusing on Supabase (database, storage, and authentication), email notifications for audit logging and user alerts, environment configuration, API key management, connection strategies, error handling patterns, Next.js build-time considerations, and security practices.

## Project Structure
The integration surface is concentrated in a small set of modules:
- A shared Supabase client initialized from environment variables
- Email notification service that reads recipients from Supabase and sends emails via a Next.js API route
- Audit logging helper that writes to a dedicated table without blocking UI flows
- Chat utilities that use Supabase database and storage
- Authentication helpers that query role tables
- Next.js config that exposes required public environment variables at build time

```mermaid
graph TB
Client["Browser App"] --> SC["Supabase Client<br/>src/supabaseClient.js"]
Client --> EN["Email Notification Service<br/>src/api/emailNotificationService.js"]
Client --> AL["Audit Logger<br/>src/api/auditLog.js"]
Client --> CA["Chat API Utils<br/>src/utils/chatApi.js"]
Client --> AU["Auth Helpers<br/>src/utils/authUtils.js"]
SC --> DB["Supabase Database"]
SC --> ST["Supabase Storage"]
EN --> API["Next.js API Route /api/send-email"]
AL --> DB
CA --> DB
CA --> ST
AU --> DB
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [next.config.mjs:2-9](file://next.config.mjs#L2-L9)

## Core Components
- Supabase client initialization using NEXT_PUBLIC environment variables
- Email notification service that:
  - Reads configured recipients from a settings table
  - Sends emails through a Next.js API endpoint
- Audit logger that performs fire-and-forget inserts into an audit table
- Chat utilities that read/write messages and upload attachments to Supabase Storage
- Auth helpers that fetch role membership from multiple tables

Key responsibilities and boundaries are isolated per file to keep integrations testable and maintainable.

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)

## Architecture Overview
The portal uses a single Supabase project for data and storage, and a Next.js API route as a secure boundary for sending emails. The Supabase client is created once and reused across modules.

```mermaid
sequenceDiagram
participant UI as "UI Layer"
participant EN as "Email Notification Service"
participant API as "Next.js API /api/send-email"
participant SUPA as "Supabase Client"
participant DB as "Supabase Database"
participant STORE as "Supabase Storage"
UI->>EN : Request send email
EN->>SUPA : Read recipients from settings
SUPA->>DB : SELECT jmis_settings
DB-->>SUPA : Recipients
SUPA-->>EN : Recipients
EN->>API : POST {subject, message, recipients}
API-->>EN : {success, messageId}
UI-->>UI : Show result
Note over UI,STORE : Chat attachments flow via Supabase Storage
UI->>SUPA : Upload attachment
SUPA->>STORE : PUT file
STORE-->>SUPA : URL
SUPA-->>UI : Public URL
```

**Diagram sources**
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Supabase Integration
- Client creation:
  - Uses NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY exposed by Next.js build-time env mapping
  - Exports a single client instance used throughout the app
- Database usage:
  - Role discovery queries multiple auth tables concurrently
  - Chat module reads/writes chat conversations and messages
- Storage usage:
  - Chat uploads files to a designated bucket under a prefixed path and retrieves public URLs
- Real-time subscriptions:
  - No real-time subscriptions are implemented in this repository; the Supabase client supports them via its SDK but they are not invoked here
- Connection pooling:
  - The client library manages connections internally; no custom pooling is configured in this codebase

```mermaid
flowchart TD
Start(["App start"]) --> Init["Create Supabase client<br/>from env vars"]
Init --> UseDB["Use DB for roles, chat, settings"]
Init --> UseStore["Use Storage for attachments"]
UseDB --> End(["Runtime"])
UseStore --> End
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)

### Email Notification Service
- Recipient resolution:
  - Reads admin and additional emails from a settings table and returns a deduplicated list
- Sending mechanism:
  - Calls a Next.js API route to send emails, returning success or error details
- Error handling:
  - Logs warnings when no recipients are configured
  - Returns structured results with success flags and error messages
- Retry and fallback:
  - No retry logic is implemented in this module; failures are surfaced to callers

```mermaid
sequenceDiagram
participant Caller as "Caller"
participant Svc as "Email Notification Service"
participant SUPA as "Supabase Client"
participant API as "/api/send-email"
Caller->>Svc : sendEmailNotification(supabase, subject, message, recipients?)
alt recipients provided
Svc->>API : POST {subject, message, recipients}
else no recipients
Svc->>SUPA : SELECT recipients from settings
SUPA-->>Svc : recipients or null
alt recipients found
Svc->>API : POST {subject, message, recipients}
else no recipients
Svc-->>Caller : {success : false, error}
end
end
API-->>Svc : {success, messageId|error}
Svc-->>Caller : Result
```

**Diagram sources**
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)

**Section sources**
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)

### Audit Logging
- Purpose:
  - Records admin/teacher actions for compliance and debugging
- Behavior:
  - Skips developer accounts and unknown users
  - Performs fire-and-forget inserts so failures do not block UI operations
  - Logs warnings on failure without throwing
- Data model:
  - Inserts into an audit table with fields for actor, role, action, target table, record id, and details

```mermaid
flowchart TD
Enter(["logAction called"]) --> CheckDev{"Is dev or unknown?"}
CheckDev --> |Yes| ExitNoop["Return immediately"]
CheckDev --> |No| Insert["Insert into audit table"]
Insert --> OnError{"Write error?"}
OnError --> |Yes| Warn["Warn and continue"]
OnError --> |No| Done["Done"]
ExitNoop --> Done
```

**Diagram sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

**Section sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

### Chat Utilities (Database + Storage)
- Conversations and messages:
  - Create, list, send, edit, and soft-delete messages
  - Updates conversation timestamps on message changes
- Attachments:
  - Enforces size limits before upload
  - Uploads to a specific bucket under a conversation-scoped prefix
  - Retrieves public URLs for display
- Contact discovery:
  - Finds teachers for a class using assignment and fallback columns

```mermaid
sequenceDiagram
participant UI as "Chat UI"
participant U as "Chat API Utils"
participant SUPA as "Supabase Client"
participant DB as "Database"
participant ST as "Storage"
UI->>U : sendMessage(...)
U->>DB : INSERT message
DB-->>U : message
U->>ST : uploadAttachment(conversationId, file)
ST-->>U : {url, name, mime, size}
U-->>UI : message with attachment info
```

**Diagram sources**
- [chatApi.js:78-127](file://src/utils/chatApi.js#L78-L127)

**Section sources**
- [chatApi.js:29-127](file://src/utils/chatApi.js#L29-L127)

### Authentication Helpers
- Role discovery:
  - Queries multiple auth tables concurrently and merges built-in developer accounts
- Role checks:
  - Provides helpers to determine admin, teacher, secretary, and developer roles
- Resilience:
  - Uses settled promises to tolerate missing tables during setup

```mermaid
classDiagram
class AuthHelpers {
+fetchAuthRoles(supabase) Promise
+isAdmin(email, adminEmails) bool
+isTeacher(email, teacherEmails) bool
+isSecretary(email, secretaryEmails) bool
+isDev(email, devEmails) bool
+canTakeAttendance(email, roles) bool
+canManageStaffAttendance(email, roles) bool
}
```

**Diagram sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)

**Section sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)

## Dependency Analysis
External dependencies relevant to integrations:
- Supabase JS SDK provides database, storage, functions, realtime, and auth clients
- Next.js exposes public environment variables at build time
- Email sending relies on a Next.js API route (not included in this repository)

```mermaid
graph LR
PKG["@supabase/supabase-js"] --> DB["PostgreSQL via PostgREST"]
PKG --> STORE["Object Storage"]
PKG --> REALTIME["Realtime (WebSocket)"]
PKG --> AUTH["Auth (JWT/session)"]
NEXT["Next.js Config"] --> ENV["Public Env Vars"]
APP["Student Portal"] --> PKG
APP --> NEXT
```

**Diagram sources**
- [package.json:11-20](file://package.json#L11-L20)
- [next.config.mjs:2-9](file://next.config.mjs#L2-L9)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [package.json:11-20](file://package.json#L11-L20)
- [next.config.mjs:2-9](file://next.config.mjs#L2-L9)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Performance Considerations
- Single Supabase client instance reduces overhead and ensures consistent configuration
- Concurrent role queries reduce latency when determining permissions
- Fire-and-forget audit logging avoids blocking critical paths
- Attachment size validation prevents large uploads and wasted bandwidth
- No custom connection pooling is configured; rely on SDK defaults

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and where to look:
- Missing recipients for email:
  - Ensure settings table contains valid admin and additional emails
  - Check console logs for warnings about missing recipients
- Email send failures:
  - Inspect the Next.js API route response for error details
  - Verify network connectivity and CORS if running cross-origin
- Audit log misses:
  - Developer accounts and unknown users are intentionally excluded
  - Failures are logged as warnings and do not interrupt flows
- Chat attachment errors:
  - Validate file size against the enforced limit
  - Confirm storage bucket exists and has correct policies

**Section sources**
- [emailNotificationService.js:70-120](file://src/api/emailNotificationService.js#L70-L120)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

## Conclusion
The student portal integrates with Supabase for data and storage and uses a Next.js API route for email delivery. The design emphasizes resilience (fire-and-forget auditing, concurrent role queries) and clear separation of concerns. Environment variables are explicitly mapped for build-time exposure. Security-sensitive keys are kept out of application code and should be managed via environment configuration. There is no explicit real-time subscription usage in this codebase, though the SDK supports it. For production, ensure robust error handling, retries, and fallbacks at the API layer for email delivery and enforce strict access controls on storage buckets and database rows.

[No sources needed since this section summarizes without analyzing specific files]