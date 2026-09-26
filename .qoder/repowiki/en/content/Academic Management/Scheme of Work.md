# Scheme of Work

<cite>
**Referenced Files in This Document**
- [page.jsx](file://app/(student)/scheme_of_work/page.jsx)
- [StudentSchemeOfWork.jsx](file://src/pages_components/StudentSchemeOfWork.jsx)
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [subjectUtils.js](file://src/utils/subjectUtils.js)
- [AdminPages.css](file://src/styles/AdminPages.css)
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
This document explains the StudentSchemeOfWork feature that displays curriculum planning documents (schemes of work) to students. It covers:
- The component architecture for rendering scheme cards with subject, term, content, and optional file attachments.
- The data model implied by the UI and Supabase integration.
- Navigation flows from the student shell into the scheme page.
- How Supabase is used to fetch class-scoped curriculum data.
- UI patterns for structured curriculum information and responsive layouts.
- Pedagogical value and integration points with lesson plans and assignments.

## Project Structure
The scheme of work feature is a Next.js App Router route that delegates to a reusable resource page factory.

```mermaid
graph TB
Route["Route<br/>app/(student)/scheme_of_work/page.jsx"] --> PageComp["Page Component<br/>src/pages_components/StudentSchemeOfWork.jsx"]
PageComp --> Factory["Resource Factory<br/>src/pages_components/StudentResourceKit.jsx"]
Factory --> ShellCtx["Student Context<br/>src/components/StudentShell.jsx"]
Factory --> Supabase["Supabase Client<br/>src/supabaseClient.js"]
ShellCtx --> Scope["Student Scope<br/>src/utils/studentScope.js"]
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/scheme_of_work/page.jsx#L1-L8)
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [page.jsx:1-8](file://app/(student)/scheme_of_work/page.jsx#L1-L8)
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)

## Core Components
- Route entry point: A minimal client route renders the page component.
- StudentSchemeOfWork: Declares the table name, title, icon, layout mode, empty message, and card renderers for topic/title, metadata (subject, term), body content, and optional file URL.
- StudentResourceKit: Provides a generic read-only resource page that:
  - Reads from a configured Supabase table scoped to the signed-in student’s class.
  - Orders results by creation time descending and limits rows.
  - Renders either a card list or a table based on configuration.
  - Displays header context (class, session, term) and item count.
- StudentShell: Supplies the authenticated student context (name, class, session, term) and global navigation including the “Scheme of Work” link.
- studentScope: Authenticates and resolves the current student scope using a stored token-based session.
- supabaseClient: Initializes the Supabase client from environment variables.
- subjectUtils: Provides canonical subject names and mappings used elsewhere in the app; while not directly consumed by the scheme page, it informs consistent subject naming across the system.

**Section sources**
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [studentScope.js:60-110](file://src/utils/studentScope.js#L60-L110)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [subjectUtils.js:103-188](file://src/utils/subjectUtils.js#L103-L188)

## Architecture Overview
The scheme of work flow connects the student shell, the route, the page component, and the shared resource factory. Data is fetched from Supabase and rendered as cards.

```mermaid
sequenceDiagram
participant User as "Student"
participant Shell as "StudentShell"
participant Route as "scheme_of_work/page.jsx"
participant Page as "StudentSchemeOfWork"
participant Kit as "StudentResourceKit"
participant DB as "Supabase"
User->>Shell : Open portal
Shell-->>User : Render sidebar + header (class/session/term)
User->>Route : Click "Scheme of Work"
Route->>Page : Render page component
Page->>Kit : makeStudentResourcePage(config)
Kit->>DB : SELECT * FROM jmis_scheme_of_work WHERE class = ? ORDER BY created_at DESC LIMIT 400
DB-->>Kit : Rows[]
Kit-->>User : Cards with title/meta/body/file
```

**Diagram sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [page.jsx:1-8](file://app/(student)/scheme_of_work/page.jsx#L1-L8)
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

## Detailed Component Analysis

### StudentSchemeOfWork Component
Purpose: Configure the generic resource page to display schemes of work for the current class.

Key behaviors:
- Uses table “jmis_scheme_of_work”.
- Title: “Scheme of Work”.
- Icon: tree-like node icon.
- Layout: cards.
- Empty state message when no records exist for the class.
- Card title: uses topic if present; otherwise falls back to subject-based title.
- Card meta: shows subject and term when available.
- Card body: displays content text.
- Optional file download via file_url.

```mermaid
flowchart TD
Start(["Render StudentSchemeOfWork"]) --> Config["Configure resource page:<br/>table, title, icon, layout, card renderers"]
Config --> Render["Render via makeStudentResourcePage"]
Render --> Display["Display cards with title/meta/body/file"]
```

**Diagram sources**
- [StudentSchemeOfWork.jsx:7-19](file://src/pages_components/StudentSchemeOfWork.jsx#L7-L19)

**Section sources**
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)

### StudentResourceKit (Generic Resource Page Factory)
Purpose: Provide a reusable, class-scoped read-only view for any Supabase table.

Responsibilities:
- Read configuration (table, empty message, icon, layout, columns/card renderers).
- Fetch data from Supabase filtered by the student’s class.
- Sort by newest first and limit results.
- Render:
  - Header with title, icon, and contextual subtitle (class/session/term).
  - Item count pill.
  - Loading spinner.
  - Error banner.
  - Empty state.
  - Card list or table depending on configuration.
- File links open external URLs.

Data fetching logic:
- Query: SELECT * FROM {config.table} WHERE class = {student.class} ORDER BY created_at DESC LIMIT 400.
- Optional personal filter (not used by scheme of work).

Rendering modes:
- Cards: each row becomes a card with configurable title, meta, body, and file.
- Table: renders a standard table with column definitions.

```mermaid
flowchart TD
Init(["Component mount"]) --> CheckStudent{"Has student?.class?"}
CheckStudent --> |No| Wait["Wait for scope"]
CheckStudent --> |Yes| Fetch["Fetch rows from Supabase"]
Fetch --> Success{"Query success?"}
Success --> |No| SetErr["Set error state"]
Success --> |Yes| ApplyFilter{"personal filter?"}
ApplyFilter --> |Yes| FilterRows["Filter by student name"]
ApplyFilter --> |No| UseRows["Use rows"]
FilterRows --> UseRows
UseRows --> RenderMode{"layout === 'cards'?"}
RenderMode --> |Yes| RenderCards["Render card list"]
RenderMode --> |No| RenderTable["Render table"]
SetErr --> RenderError["Render error banner"]
```

**Diagram sources**
- [StudentResourceKit.jsx:43-76](file://src/pages_components/StudentResourceKit.jsx#L43-L76)
- [StudentResourceKit.jsx:96-153](file://src/pages_components/StudentResourceKit.jsx#L96-L153)

**Section sources**
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

### StudentShell and Navigation
Purpose: Provide authentication context and global navigation.

Navigation:
- Includes a “Scheme of Work” menu item linking to /scheme_of_work.
- Header shows student name, class, session, and term.

Context:
- Exposes StudentContext with student, settings, session, term, and utility functions.

```mermaid
graph LR
Nav["Sidebar NAV"] --> Link["Link '/scheme_of_work'"]
Header["Topbar"] --> Info["Name · Class · Session · Term"]
Context["StudentContext"] --> Page["Any student page"]
```

**Diagram sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [StudentShell.jsx:171-186](file://src/components/StudentShell.jsx#L171-L186)

**Section sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [StudentShell.jsx:171-186](file://src/components/StudentShell.jsx#L171-L186)

### Authentication and Scope Resolution
Purpose: Validate and load the student’s scope using a lightweight token-based session.

Flow:
- On app start, check for stored session.
- Resolve full scope by validating token against the database.
- Handle blocked/suspended statuses.
- Persist session changes across tabs.

Relevance to scheme of work:
- Ensures the correct class is used to filter scheme records.
- Provides term/session context shown in headers.

**Section sources**
- [studentScope.js:20-45](file://src/utils/studentScope.js#L20-L45)
- [studentScope.js:60-110](file://src/utils/studentScope.js#L60-L110)

### Supabase Integration
Purpose: Initialize the Supabase client and perform queries.

Details:
- Client initialized with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
- Scheme of work data is fetched from table jmis_scheme_of_work, filtered by class, ordered by created_at desc, limited to 400 rows.

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

### UI Patterns and Responsive Layouts
- Cards: Each scheme appears as a card with a gradient head, title, metadata, body text, and optional file link.
- Header: Shows page title, icon, and contextual subtitle (class/session/term).
- Count badge: Shows number of items.
- Loading and empty states: Spinner and friendly empty message.
- Dark theme support: Consistent styling across light/dark modes.
- Responsive: Flexbox/grid utilities ensure readability on small screens.

**Section sources**
- [AdminPages.css:18-25](file://src/styles/AdminPages.css#L18-L25)
- [AdminPages.css:192-249](file://src/styles/AdminPages.css#L192-L249)
- [AdminPages.css:515-556](file://src/styles/AdminPages.css#L515-L556)
- [AdminPages.css:725-800](file://src/styles/AdminPages.css#L725-L800)

## Dependency Analysis
High-level dependencies between components and modules:

```mermaid
graph TB
SOW["StudentSchemeOfWork.jsx"] --> SK["StudentResourceKit.jsx"]
SK --> SC["supabaseClient.js"]
SK --> CTX["StudentShell.jsx (context)"]
CTX --> SCOPE["studentScope.js"]
SOW --> CSS["AdminPages.css"]
```

**Diagram sources**
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [AdminPages.css:1-952](file://src/styles/AdminPages.css#L1-L952)

**Section sources**
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [AdminPages.css:1-952](file://src/styles/AdminPages.css#L1-L952)

## Performance Considerations
- Row limit: Queries are capped at 400 rows to avoid large payloads.
- Ordering: Sorting by created_at desc ensures latest versions appear first.
- Filtering: Server-side filtering by class reduces unnecessary data transfer.
- Rendering: Cards are simple DOM nodes; heavy formatting is avoided in favor of plain text content.
- Caching: No explicit caching layer is implemented; consider adding React Query or SWR for future improvements if needed.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No schemes displayed:
  - Verify that the student’s class matches records in jmis_scheme_of_work.
  - Confirm that teachers have published schemes for the class.
- Error banner shown:
  - Check network connectivity and Supabase environment variables.
  - Inspect browser console for query errors.
- Incorrect subject or term metadata:
  - Ensure the source data includes valid subject and term fields.
- File link not working:
  - Confirm file_url is accessible and correctly hosted.

Operational checks:
- Confirm StudentContext is provided by StudentShell.
- Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
- Validate that the jmis_scheme_of_work table exists and has a class column.

**Section sources**
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)
- [StudentResourceKit.jsx:96-106](file://src/pages_components/StudentResourceKit.jsx#L96-L106)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Conclusion
The StudentSchemeOfWork feature provides a clean, class-scoped view of curriculum planning documents. It leverages a reusable resource factory to render schemes as cards with subject, term, content, and optional files. The design emphasizes clarity, responsiveness, and consistency with the rest of the student portal. While the current implementation focuses on display and navigation, it can be extended with richer interactions such as progress tracking indicators and deeper integration with lesson plans and assignments.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Data Model Structure (Inferred)
Based on the UI usage, the scheme of work data model includes:
- id: unique identifier for each record.
- class: filters which students see the record.
- subject: subject name associated with the scheme.
- term: academic term label.
- topic: optional topic heading for the scheme.
- content: textual description of learning objectives, timelines, and assessment criteria.
- file_url: optional downloadable file link.
- created_at: timestamp used for ordering.

Example structure (conceptual):
- { id, class, subject, term, topic, content, file_url, created_at }

[No sources needed since this section describes conceptual data model inferred from code usage]

### Navigation Flow Example
- Student navigates from the dashboard to “Scheme of Work”.
- The route renders the page component.
- The page configures the resource factory with the scheme table and card renderers.
- The factory fetches class-scoped schemes and renders them as cards.

```mermaid
sequenceDiagram
participant U as "User"
participant N as "Nav"
participant R as "Route"
participant P as "Page"
participant K as "Kit"
U->>N : Click "Scheme of Work"
N->>R : Navigate to /scheme_of_work
R->>P : Render StudentSchemeOfWork
P->>K : makeStudentResourcePage(config)
K-->>U : Show cards
```

**Diagram sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [page.jsx:1-8](file://app/(student)/scheme_of_work/page.jsx#L1-L8)
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)
- [StudentResourceKit.jsx:43-76](file://src/pages_components/StudentResourceKit.jsx#L43-L76)

### Integration with Lesson Plans and Assignments
- Lesson plans (“Lesson Coverage”) use the same resource factory pattern, enabling consistent presentation of curriculum-related materials.
- Assignments are another student-facing module within the same shell, allowing students to navigate between schemes, lesson coverage, and assignments seamlessly.

**Section sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)

### Pedagogical Value
- Transparency: Students can see planned topics, objectives, and assessments ahead of time.
- Alignment: Links between schemes and lesson plans help students understand how daily lessons fit into broader goals.
- Self-regulation: Clear timelines and criteria support planning and self-paced study.
- Accessibility: Simple card layout and optional file downloads make resources easy to consume on various devices.

[No sources needed since this section provides general guidance]