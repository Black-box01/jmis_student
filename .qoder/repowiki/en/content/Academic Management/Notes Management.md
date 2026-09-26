# Notes Management

<cite>
**Referenced Files in This Document**
- [page.jsx](file://app/(student)/notes/page.jsx)
- [StudentNotes.jsx](file://src/pages_components/StudentNotes.jsx)
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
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
This document explains the student notes management system implemented for the student portal. It focuses on how students view class-shared notes, how data is fetched from Supabase, and how the UI renders note cards with optional file attachments. The current implementation is read-only for students: it displays notes published to a specific class and does not include creation or editing capabilities within this codebase.

Key points:
- Students see notes scoped to their class and academic session/term context.
- Notes are rendered as cards with title, metadata (subject, term, uploader), body content, and an optional downloadable file link.
- Data retrieval uses Supabase with a limit and ordering by recency.
- There is no built-in search, rich text editor, or write operations in the student-facing code shown here.

## Project Structure
The notes feature spans a Next.js route and reusable React components:
- Route entry point under app/(student)/notes maps to a page component.
- StudentNotes configures the generic resource page factory.
- StudentResourceKit provides the shared logic for fetching, filtering, and rendering resources.
- StudentShell supplies the authenticated student context (name, class, session, term).
- supabaseClient initializes the Supabase client.

```mermaid
graph TB
A["app/(student)/notes/page.jsx"] --> B["src/pages_components/StudentNotes.jsx"]
B --> C["src/pages_components/StudentResourceKit.jsx"]
C --> D["src/supabaseClient.js"]
C --> E["src/components/StudentShell.jsx"]
E --> F["src/utils/studentScope.js"]
```

**Diagram sources**
- [page.jsx:1-7](file://app/(student)/notes/page.jsx#L1-L7)
- [StudentNotes.jsx:1-19](file://src/pages_components/StudentNotes.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [page.jsx:1-7](file://app/(student)/notes/page.jsx#L1-L7)
- [StudentNotes.jsx:1-19](file://src/pages_components/StudentNotes.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
- StudentNotes: Declares the notes resource configuration (table name, layout, card fields).
- makeStudentResourcePage: Factory that builds a read-only resource page with Supabase fetch, error handling, empty state, and two layouts (cards and table).
- StudentShell: Provides the authenticated student context used to scope data by class and display session/term.
- studentScope: Resolves the signed-in student’s identity and academic context (class, session, term).
- supabaseClient: Exposes a configured Supabase client instance.

Responsibilities:
- StudentNotes: Declarative mapping of note fields to UI.
- StudentResourceKit: Data loading, filtering by class, optional personal filter, pagination via limit, and rendering.
- StudentShell: Authentication flow and context distribution.
- studentScope: Session persistence and validation against the database.
- supabaseClient: Environment-based Supabase initialization.

**Section sources**
- [StudentNotes.jsx:1-19](file://src/pages_components/StudentNotes.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Architecture Overview
The notes feature follows a layered architecture:
- Presentation layer: Next.js route and React components render the notes list.
- Business logic layer: StudentResourceKit encapsulates data fetching, filtering, and presentation logic.
- Data layer: Supabase client queries the jmis_notes table.
- Context layer: StudentShell and studentScope provide authenticated user context and academic scoping.

```mermaid
sequenceDiagram
participant U as "User"
participant R as "Route page.jsx"
participant N as "StudentNotes.jsx"
participant K as "StudentResourceKit.jsx"
participant S as "StudentShell.jsx"
participant SC as "studentScope.js"
participant SB as "Supabase Client"
participant DB as "jmis_notes"
U->>R : Open /notes
R->>N : Render default export
N->>K : makeStudentResourcePage(config)
K->>S : Read StudentContext (student.class, session, term)
S-->>K : { student, settings }
K->>SC : (optional) validate scope if needed
K->>SB : SELECT * FROM jmis_notes WHERE class = ? ORDER BY created_at DESC LIMIT 400
SB-->>K : rows[]
K-->>N : rows[]
N-->>U : Render cards with title, meta, body, file link
```

**Diagram sources**
- [page.jsx:1-7](file://app/(student)/notes/page.jsx#L1-L7)
- [StudentNotes.jsx:1-19](file://src/pages_components/StudentNotes.jsx#L1-L19)
- [StudentResourceKit.jsx:43-76](file://src/pages_components/StudentResourceKit.jsx#L43-L76)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [studentScope.js:81-109](file://src/utils/studentScope.js#L81-L109)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### StudentNotes Configuration
Purpose:
- Declare which Supabase table to query.
- Define the card layout and field mappings for title, metadata, body, and file URL.

Behavior:
- Uses layout "cards".
- Displays subject, term, and uploader as metadata.
- Renders content as plain text with preserved whitespace.
- Supports optional file_url for download/open actions.

```mermaid
flowchart TD
Start(["StudentNotes config"]) --> T["table: jmis_notes"]
Start --> L["layout: cards"]
Start --> C["card.title -> r.title"]
Start --> M["card.meta -> [r.subject, r.term, r.uploaded_by]"]
Start --> B["card.body -> r.content"]
Start --> F["card.file -> r.file_url"]
```

**Diagram sources**
- [StudentNotes.jsx:7-18](file://src/pages_components/StudentNotes.jsx#L7-L18)

**Section sources**
- [StudentNotes.jsx:1-19](file://src/pages_components/StudentNotes.jsx#L1-L19)

### StudentResourceKit: Resource Page Factory
Responsibilities:
- Reads the authenticated student context (class, session, term).
- Fetches records from a configurable Supabase table.
- Filters by class; optionally filters by student name when personal mode is enabled.
- Orders results by created_at descending and limits to 400 rows.
- Renders either a card grid or a table based on configuration.
- Handles loading, error, and empty states.

Data model assumptions inferred from usage:
- Each row includes at least: id (or fallback index), title, content, subject, term, uploaded_by, file_url, created_at, class.

Rendering details:
- Cards show title, concatenated metadata, body text, and a file link button.
- Table mode supports dynamic columns with custom renderers.

Error and state handling:
- Shows a warning icon and message on errors.
- Shows a spinner while loading.
- Shows a configurable empty message when no rows are returned.

```mermaid
flowchart TD
Enter(["makeStudentResourcePage(config)"]) --> UseCtx["Read StudentContext<br/>student.class, session, term"]
UseCtx --> Query["Supabase: select * from config.table<br/>where class = student.class<br/>order by created_at desc<br/>limit 400"]
Query --> Personal{"personal mode?"}
Personal --> |Yes| FilterName["Filter by normalized student_name"]
Personal --> |No| RowsReady["Rows ready"]
FilterName --> RowsReady
RowsReady --> Layout{"config.layout === 'cards'?"}
Layout --> |Yes| RenderCards["Render cards:<br/>title, meta, body, file"]
Layout --> |No| RenderTable["Render table with columns"]
RenderCards --> Exit(["Return JSX"])
RenderTable --> Exit
```

**Diagram sources**
- [StudentResourceKit.jsx:43-153](file://src/pages_components/StudentResourceKit.jsx#L43-L153)

**Section sources**
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

### StudentShell and Student Scope
Role:
- Authenticates the student using stored credentials and validates them against the database.
- Provides a context object containing student info and academic settings (session, term).
- Supplies navigation and shell UI around all student pages.

Relevance to notes:
- The notes page relies on student.class to scope data.
- The header shows session and term, which also appear in note metadata.

```mermaid
classDiagram
class StudentShell {
+state phase
+scope
+signOut()
+reload()
}
class StudentContext {
<<context>>
}
class StudentScope {
+student
+settings
+session
+term
}
StudentShell --> StudentContext : "provides"
StudentShell --> StudentScope : "resolves via studentScope.js"
```

**Diagram sources**
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [studentScope.js:81-109](file://src/utils/studentScope.js#L81-L109)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### Supabase Integration
Initialization:
- Creates a Supabase client using environment variables for URL and anon key.

Notes data access:
- Reads from the jmis_notes table.
- Filters by class equal to the student’s class.
- Orders by created_at descending.
- Limits results to 400 rows.

File attachments:
- If a row contains file_url, a clickable link is provided to open/download the file.

```mermaid
sequenceDiagram
participant Kit as "StudentResourceKit"
participant SB as "Supabase Client"
participant DB as "jmis_notes"
Kit->>SB : from("jmis_notes").select("*")
SB->>DB : WHERE class = ?
SB->>DB : ORDER BY created_at DESC
SB->>DB : LIMIT 400
DB-->>SB : rows[]
SB-->>Kit : rows[]
```

**Diagram sources**
- [StudentResourceKit.jsx:57-62](file://src/pages_components/StudentResourceKit.jsx#L57-L62)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentResourceKit.jsx:57-62](file://src/pages_components/StudentResourceKit.jsx#L57-L62)

## Dependency Analysis
High-level dependencies:
- app/(student)/notes/page.jsx depends on src/pages_components/StudentNotes.jsx.
- StudentNotes.jsx depends on StudentResourceKit.jsx.
- StudentResourceKit.jsx depends on StudentShell.jsx (for context) and supabaseClient.js (for data).
- StudentShell.jsx depends on studentScope.js for authentication and scope resolution.

```mermaid
graph LR
P["app/(student)/notes/page.jsx"] --> N["src/pages_components/StudentNotes.jsx"]
N --> K["src/pages_components/StudentResourceKit.jsx"]
K --> S["src/components/StudentShell.jsx"]
K --> C["src/supabaseClient.js"]
S --> U["src/utils/studentScope.js"]
```

**Diagram sources**
- [page.jsx:1-7](file://app/(student)/notes/page.jsx#L1-L7)
- [StudentNotes.jsx:1-19](file://src/pages_components/StudentNotes.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [page.jsx:1-7](file://app/(student)/notes/page.jsx#L1-L7)
- [StudentNotes.jsx:1-19](file://src/pages_components/StudentNotes.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Performance Considerations
Current behavior:
- All matching rows are fetched up to a hard limit of 400 and ordered server-side by created_at.
- No client-side search or incremental loading is implemented.

Recommendations for large collections:
- Implement server-side pagination (cursor or offset) to reduce payload size.
- Add server-side search and filters (by subject, term, uploader) to avoid full scans.
- Cache frequently accessed notes using React Query or SWR to minimize repeated network calls.
- Optimize image/file downloads by serving through a CDN and lazy-loading previews.
- Avoid unnecessary re-renders by memoizing card components and stable keys.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Empty notes list:
  - Verify the student’s class matches the class field in jmis_notes.
  - Confirm that notes exist for the current session/term context.
- Error state displayed:
  - Check Supabase environment variables (URL and anon key).
  - Inspect browser console for Supabase errors and ensure proper RLS policies allow reading jmis_notes for the student’s class.
- File link not working:
  - Ensure file_url is present and publicly accessible or signed appropriately.
- Incorrect session/term display:
  - Validate that studentScope resolves settings.session and settings.term correctly.

Operational checks:
- Confirm the route renders StudentNotes.
- Confirm StudentResourceKit reads from jmis_notes and applies the class filter.
- Confirm StudentShell provides a valid student context.

**Section sources**
- [StudentResourceKit.jsx:57-72](file://src/pages_components/StudentResourceKit.jsx#L57-L72)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [studentScope.js:81-109](file://src/utils/studentScope.js#L81-L109)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Conclusion
The student notes feature provides a simple, class-scoped, read-only view of shared notes with optional file attachments. It leverages a reusable resource page factory to keep the implementation concise and consistent across other student resources. While robust for displaying notes, it currently lacks creation/editing, search, and advanced performance features. Future enhancements should introduce secure write operations, search/filtering, pagination, caching, and richer media support aligned with the broader academic context.

[No sources needed since this section summarizes without analyzing specific files]