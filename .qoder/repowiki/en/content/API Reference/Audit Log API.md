# Audit Log API

<cite>
**Referenced Files in This Document**
- [auditLog.js](file://src/api/auditLog.js)
- [StudentProfile.jsx](file://src/pages_components/StudentProfile.jsx)
- [supabaseClient.js](file://src/supabaseClient.js)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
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
This document describes the audit logging system used by the student portal to record user actions for compliance, debugging, and reporting. The system provides a fire-and-forget helper that inserts audit entries into a dedicated table without blocking UI flows or failing on errors. It currently supports recording profile updates and can be extended to capture other user actions such as assignment submissions and attendance changes.

## Project Structure
The audit logging implementation is minimal and focused:
- A client-side helper function writes audit entries to a database table via Supabase.
- A student profile page demonstrates how to call the helper after a successful update.
- A shared Supabase client provides the database connection.
- An email notification service exists in the project but is not directly tied to audit logging.

```mermaid
graph TB
subgraph "Frontend"
Profile["StudentProfile.jsx"]
Helper["auditLog.js<br/>logAction()"]
Client["supabaseClient.js<br/>supabase instance"]
end
subgraph "Backend Storage"
DB["Supabase Database<br/>Table: jmis_auditlogs"]
end
Profile --> Helper
Helper --> Client
Client --> DB
```

**Diagram sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [auditLog.js:1-42](file://src/api/auditLog.js#L1-L42)
- [StudentProfile.jsx:1-156](file://src/pages_components/StudentProfile.jsx#L1-L156)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
- logAction(supabase, entry): Inserts an audit record into the database using the provided Supabase client. It is designed to be non-blocking and resilient to failures so that auditing does not impact user experience.
- StudentProfile save flow: After updating the student’s contact information, it calls logAction to record a profile update event with relevant metadata.

Key behaviors:
- Fire-and-forget: Insertions are not awaited in UI paths; errors are logged to console warnings.
- Exclusions: Developer emails and unknown users are intentionally excluded from logging.
- Metadata: Supports capturing before/after snapshots or field lists in a JSONB details object.

**Section sources**
- [auditLog.js:10-42](file://src/api/auditLog.js#L10-L42)
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)

## Architecture Overview
The audit logging architecture centers around a single helper that performs asynchronous inserts into a dedicated audit table. The helper uses the shared Supabase client configured via environment variables.

```mermaid
sequenceDiagram
participant UI as "StudentProfile.jsx"
participant Helper as "auditLog.js"
participant SB as "supabaseClient.js"
participant DB as "jmis_auditlogs"
UI->>UI : Update profile fields
UI->>SB : supabase.from("jmis_student").update(...)
SB-->>UI : Success or error
UI->>Helper : logAction(supabase, { email, role, action, targetTable, recordId, details })
Helper->>SB : insert({ email, role, action, target_table, record_id, details })
SB->>DB : INSERT row
DB-->>SB : Result (error or success)
SB-->>Helper : Promise result
Helper-->>UI : No await; continue UI flow
```

**Diagram sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Audit Log Entry Schema
The audit entry schema corresponds to the fields inserted by the helper. The table name used is jmis_auditlogs.

- email: string — Actor identifier (e.g., student or staff email).
- role: string — Actor role (e.g., 'student', 'admin', 'teacher', 'staff').
- action: string — Human-readable action type (e.g., 'student_profile_update').
- target_table: string — Name of the affected table (e.g., 'jmis_student').
- record_id: string — Identifier of the affected record (stored as string even if numeric).
- details: object — JSONB payload for context (e.g., list of changed fields or before/after snapshots).

Notes:
- Timestamps are not set by this helper; they may be added by database defaults or triggers if configured elsewhere.
- Unknown or excluded emails are skipped to avoid noise and protect privacy.

**Section sources**
- [auditLog.js:10-42](file://src/api/auditLog.js#L10-L42)

### Creating Audit Entries
Usage pattern:
- Call logAction after a successful write operation in your business logic.
- Provide actor identity (email), role, action, target table, record ID, and optional details.
- Do not await the call; treat it as best-effort background logging.

Example usage path:
- Profile update flow logs a 'student_profile_update' action with the affected fields captured in details.

**Section sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

### Retrieving and Filtering Logs
Current codebase does not include a client-side retrieval endpoint for audit logs. To query logs:
- Use the same Supabase client to select from jmis_auditlogs.
- Typical filters:
  - By actor email or role
  - By action type
  - By target table and record ID
  - By time range (if timestamps exist in the table)
- For performance, limit results and paginate when necessary.

Recommended query patterns:
- User activity timeline: filter by email and order by timestamp descending.
- Compliance report: filter by action types and date range, group by actor and action.
- Debugging issues: filter by target_table and record_id to see all changes to a specific entity.

Note: These queries assume the presence of appropriate indexes and possibly a created_at column in the audit table.

[No sources needed since this section provides general guidance]

### Examples of Logging Different Actions
- Profile updates: Already implemented in the student profile page; records which fields were changed.
- Assignment submissions: Add a logAction call after successfully submitting an assignment, with action like 'assignment_submit' and details containing assignment id and submission metadata.
- Attendance changes: If attendance is modified by staff or automated processes, call logAction with action like 'attendance_update' and details including attendance date and status change.

Implementation tip:
- Keep action names consistent and descriptive.
- Include only necessary identifiers in details; avoid storing sensitive data.

**Section sources**
- [StudentProfile.jsx:52-63](file://src/pages_components/StudentProfile.jsx#L52-L63)
- [auditLog.js:10-42](file://src/api/auditLog.js#L10-L42)

### Retention Policies and Log Rotation
The current frontend helper does not implement retention or rotation. Recommended strategies:
- Define retention periods based on compliance needs (e.g., 1–3 years).
- Implement server-side or database-level policies to archive or purge old logs.
- Use partitioning by date for efficient archival and deletion.
- Ensure backups align with retention requirements.

[No sources needed since this section provides general guidance]

### Storage Considerations
- Table design: Ensure jmis_auditlogs has suitable columns and indexes for common queries (actor, action, date range).
- Data size: Avoid large payloads in details; store references instead of full objects when possible.
- Performance: Use batch inserts sparingly; prefer single inserts per action to maintain clarity.
- Security: Restrict access to audit tables via database roles and policies.

[No sources needed since this section provides general guidance]

## Dependency Analysis
The audit logging depends on:
- Supabase client configuration via environment variables.
- The jmis_auditlogs table in the database.
- Optional integration points (e.g., email notifications) are separate and not required for audit logging.

```mermaid
graph LR
Env["Environment Variables<br/>NEXT_PUBLIC_SUPABASE_URL<br/>NEXT_PUBLIC_SUPABASE_ANON_KEY"] --> SB["supabaseClient.js"]
SB --> Helper["auditLog.js"]
Helper --> DB["jmis_auditlogs"]
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Performance Considerations
- Fire-and-forget logging ensures UI responsiveness.
- Avoid awaiting audit inserts in critical paths.
- Batch operations should be used judiciously to prevent overhead.
- Monitor console warnings for failed inserts and address underlying issues.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing actor email: Ensure the caller passes a valid email; otherwise, the log will be skipped.
- Developer accounts excluded: Verify that the actor email is not in the exclusion list.
- Database errors: Check console warnings for insertion errors and validate table permissions and schema.
- Unknown user: Logs are skipped for unknown users to protect privacy.

Operational tips:
- Validate Supabase credentials and network connectivity.
- Confirm that jmis_auditlogs exists and is writable by the anon key or appropriate role.
- Review application logs for audit-related warnings.

**Section sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Conclusion
The audit logging system provides a lightweight, resilient mechanism to record user actions for compliance and debugging. It focuses on non-blocking inserts and privacy-conscious exclusions. Extend it by adding logAction calls at key user interactions, standardize action names, and ensure robust querying and retention policies on the backend.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Security and Privacy Considerations
- Sensitive data: Do not log passwords, tokens, or personally identifiable information beyond what is necessary. Use identifiers and references in details.
- Access controls: Restrict read/write access to audit tables via database roles and policies.
- Privacy compliance: Follow institutional and regional regulations for data retention and access.
- Exclusions: Maintain exclusion lists for developer or test accounts to reduce noise and risk.

[No sources needed since this section provides general guidance]

### Query Patterns for Auditing and Reporting
- User activity timeline: Filter by email and sort by time.
- Compliance reports: Aggregate by action type and date ranges.
- Debugging: Filter by target_table and record_id to trace changes.

[No sources needed since this section provides general guidance]