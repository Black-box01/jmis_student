# Email Notification API

<cite>
**Referenced Files in This Document**
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [auditLog.js](file://src/api/auditLog.js)
- [.env.local](file://.env.local)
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
This document provides comprehensive API documentation for the email notification service used by the student portal. It covers how recipients are resolved, how emails are sent via a Next.js API route, and what the client-side service returns. It also outlines current limitations (such as missing template support and attachments), security considerations, and recommendations for extending the system with queueing, retries, bounce handling, rate limiting, and template variables.

## Project Structure
The email notification capability is implemented as a client-side utility that:
- Resolves recipients from Supabase settings
- Sends an HTTP POST to a Next.js API route at /api/send-email
- Returns a structured result indicating success or failure

```mermaid
graph TB
Client["Client App<br/>React UI"] --> Service["emailNotificationService.js"]
Service --> Supabase["Supabase Settings<br/>jmis_settings"]
Service --> APIRoute["Next.js Route<br/>/api/send-email"]
APIRoute --> MailProvider["Email Provider<br/>(External)"]
```

**Diagram sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

**Section sources**
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [.env.local:1-5](file://.env.local#L1-L5)

## Core Components
- Recipient resolution:
  - Reads admin email and additional comma-separated emails from jmis_settings.
  - Normalizes and deduplicates recipients into an array.
- Email sending:
  - Accepts subject, message body, and optional recipient list.
  - Calls /api/send-email with JSON payload containing subject, message, and recipients.
  - Returns a standardized response object with success flag and optional messageId or error details.

Key responsibilities:
- Resolve recipients from configuration
- Validate presence of recipients before sending
- Normalize input to an array
- Forward request to server-side endpoint
- Return consistent results to callers

**Section sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

## Architecture Overview
The email flow uses a simple client-to-server pattern:

```mermaid
sequenceDiagram
participant UI as "UI"
participant Svc as "emailNotificationService.js"
participant DB as "Supabase<br/>jmis_settings"
participant API as "/api/send-email"
participant MP as "Mail Provider"
UI->>Svc : sendEmailNotification(subject, message, recipients?)
alt recipients not provided
Svc->>DB : get adminEmail, additionalemails
DB-->>Svc : recipients[]
end
Svc->>API : POST {subject, message, recipients[]}
API-->>Svc : {success, messageId|error}
Svc-->>UI : {success, messageId|error}
```

**Diagram sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

## Detailed Component Analysis

### Recipient Resolution
- Data source: Supabase table jmis_settings
- Fields used:
  - adminEmail: primary recipient
  - additionalemails: comma-separated list of additional recipients
- Behavior:
  - If no settings row exists or fields are empty, returns null
  - Parses and trims additional emails; filters out empty entries
  - Returns an array of valid email addresses or null

Complexity:
- Time: O(n) where n is number of additional emails (split + trim + filter)
- Space: O(k) where k is number of valid recipients

Error handling:
- Database errors are caught and logged; function returns null
- Missing fields are handled gracefully

Recommendations:
- Add validation to ensure each entry is a valid email format
- Deduplicate recipients to avoid duplicates
- Cache recipients for short periods to reduce DB calls

```mermaid
flowchart TD
Start(["Resolve Recipients"]) --> Fetch["Fetch jmis_settings"]
Fetch --> HasRow{"Settings row exists?"}
HasRow --> |No| NullReturn["Return null"]
HasRow --> |Yes| BuildList["Build recipients list<br/>adminEmail + parsed additionalemails"]
BuildList --> TrimFilter["Trim and filter empty entries"]
TrimFilter --> AnyRecipients{"Any recipients?"}
AnyRecipients --> |No| NullReturn
AnyRecipients --> |Yes| ReturnArray["Return recipients[]"]
```

**Diagram sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)

**Section sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)

### Sending Emails
- Input parameters:
  - supabase: client instance (used only when recipients are not provided)
  - subject: string
  - message: string
  - recipients: optional string or array of strings
- Processing:
  - If recipients are not provided, resolves them from Supabase
  - Ensures recipients is always an array
  - Logs subject and message length for diagnostics
  - POSTs JSON to /api/send-email
- Output:
  - On success: { success: true, messageId }
  - On failure: { success: false, error, details? }
  - Network exceptions return { success: false, error: message }

Validation and safety:
- No explicit content sanitization is performed on the client side
- No attachment support in the current implementation
- No template engine or variable substitution

Rate limiting and concurrency:
- Not implemented in this service
- Queueing and retry logic are not present

Security considerations:
- The service trusts caller-provided subject/message/recipients without validation
- Sensitive data may be logged (e.g., subject and message length); consider redaction policies

```mermaid
flowchart TD
Entry(["sendEmailNotification"]) --> CheckRecipients{"recipients provided?"}
CheckRecipients --> |No| GetRecipients["Get recipients from Supabase"]
GetRecipients --> ValidRecipients{"Recipients found?"}
ValidRecipients --> |No| FailNoRecipients["Return error: No recipients configured"]
ValidRecipients --> |Yes| Normalize["Normalize to array"]
CheckRecipients --> |Yes| Normalize
Normalize --> PostAPI["POST /api/send-email"]
PostAPI --> ResponseOK{"response.ok?"}
ResponseOK --> |Yes| Success["Return {success:true, messageId}"]
ResponseOK --> |No| Failure["Return {success:false, error, details}"]
```

**Diagram sources**
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

**Section sources**
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

### API Contract: /api/send-email
Note: The actual route implementation is not included in this repository snapshot. The client expects the following contract:

- Endpoint: POST /api/send-email
- Request body:
  - subject: string
  - message: string
  - recipients: string[]
- Response:
  - On success:
    - status: 2xx
    - body: { messageId: string }
  - On failure:
    - status: non-2xx
    - body: { error: string, details?: any }

Integration notes:
- The client sends Content-Type: application/json
- The client logs response status and body for debugging

**Section sources**
- [emailNotificationService.js:91-116](file://src/api/emailNotificationService.js#L91-L116)

### Template Management and Variables
Current state:
- No template engine or variable substitution is implemented
- Messages are passed as plain strings

Recommended extension:
- Introduce a templates table with fields such as id, name, subject_template, body_template, locale, active
- Support variables like {{studentName}}, {{assignmentTitle}}, {{dueDate}}
- Provide a render function that substitutes variables safely
- Validate template syntax and provide fallbacks

Security:
- Sanitize user-supplied values before rendering
- Avoid executing arbitrary code in templates

[No sources needed since this section proposes future enhancements]

### Attachment Handling
Current state:
- No attachment support in the client service or documented API contract

Recommended extension:
- Extend request body to include multipart/form-data or base64-encoded attachments
- Enforce size limits and allowed MIME types
- Scan attachments for malware if possible
- Stream large files to the mail provider

[No sources needed since this section proposes future enhancements]

### Supported Email Formats
Current state:
- Plain text messages are supported
- HTML formatting is not explicitly validated or enforced

Recommendations:
- Allow both plain text and HTML bodies
- Provide a default HTML template with a plain-text fallback
- Sanitize HTML to prevent XSS

[No sources needed since this section proposes future enhancements]

### Delivery Status Tracking
Current state:
- The client receives a messageId on success but does not persist delivery status
- No polling or webhook integration is implemented

Recommended extension:
- Persist messageId along with metadata (subject, recipients, timestamp)
- Implement webhooks or polling to track delivery outcomes (sent, delivered, bounced, failed)
- Expose status via an internal API for dashboards

[No sources needed since this section proposes future enhancements]

### Error Handling, Retry Mechanisms, and Bounce Processing
Current state:
- Network errors and non-2xx responses are returned to the caller
- No automatic retries or exponential backoff
- No bounce processing

Recommended extension:
- Implement retry with exponential backoff and jitter
- Classify errors (transient vs permanent)
- Track bounces and suppress invalid addresses
- Provide observability (metrics, alerts)

[No sources needed since this section proposes future enhancements]

### Rate Limiting and Queue Management
Current state:
- No built-in rate limiting or queueing
- All requests are synchronous from the client perspective

Recommended extension:
- Use a job queue (e.g., Redis-backed) to batch and throttle sends
- Apply per-recipient and global rate limits
- Process jobs asynchronously on the server

[No sources needed since this section proposes future enhancements]

### Asynchronous Processing Patterns
Current state:
- The client waits for the /api/send-email response before continuing

Recommended patterns:
- Fire-and-forget: enqueue job and return immediately
- Polling: client polls a status endpoint using messageId
- Webhooks: server notifies external systems on delivery events

[No sources needed since this section proposes future enhancements]

### Security Considerations
- Input validation:
  - Validate and normalize all email addresses
  - Enforce maximum lengths for subject and message
  - Sanitize HTML content if HTML emails are enabled
- Recipient verification:
  - Ensure recipients belong to allowed domains or verified lists
  - Prevent open relay abuse by validating sender identity
- Spam prevention:
  - Enforce rate limits per sender and per recipient
  - Include unsubscribe links for marketing-style notifications
  - Monitor bounce rates and block repeat offenders
- Secrets management:
  - Store SMTP credentials and provider keys in environment variables
  - Never log sensitive headers or tokens

[No sources needed since this section provides general guidance]

## Dependency Analysis
The email service depends on:
- Supabase client for reading settings
- Next.js API route for sending emails
- External mail provider (not shown in repo)

```mermaid
graph LR
EN["emailNotificationService.js"] --> SB["Supabase Client"]
EN --> API["/api/send-email"]
API --> MP["Mail Provider"]
```

**Diagram sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:91-116](file://src/api/emailNotificationService.js#L91-L116)

**Section sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:91-116](file://src/api/emailNotificationService.js#L91-L116)

## Performance Considerations
- Minimize database reads by caching recipients for a short TTL
- Batch multiple notifications when appropriate
- Avoid logging sensitive content; keep logs concise
- Prefer streaming for large payloads if attachments are added later

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No recipients configured:
  - Symptom: Service returns error indicating no recipients
  - Action: Populate jmis_settings.adminEmail and/or additionalemails
- API route not available:
  - Symptom: Network error or non-2xx response from /api/send-email
  - Action: Ensure the Next.js route exists and is deployed correctly
- Invalid email addresses:
  - Symptom: Mail provider rejects addresses
  - Action: Validate and normalize recipients before sending
- Excessive logs:
  - Symptom: Verbose console output during development
  - Action: Adjust logging levels in production

Related utilities:
- Audit logging helper demonstrates fire-and-forget patterns and safe error handling

**Section sources**
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

## Conclusion
The current email notification service provides a straightforward mechanism to resolve recipients from Supabase and send plain-text emails via a Next.js API route. To meet production-grade requirements, extend the system with template rendering, attachment support, delivery tracking, retries, bounce handling, rate limiting, and robust security controls. These enhancements will improve reliability, scalability, and safety while enabling richer notification experiences such as assignment reminders, result announcements, and system alerts.