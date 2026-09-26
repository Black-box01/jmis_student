# Attendance Monitoring

<cite>
**Referenced Files in This Document**
- [StudentAttendance.jsx](file://src/pages_components/StudentAttendance.jsx)
- [page.jsx](file://app/(student)/attendance/page.jsx)
- [supabaseClient.js](file://src/supabaseClient.js)
- [AdminPages.css](file://src/styles/AdminPages.css)
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [next.config.mjs](file://next.config.mjs)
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
This document explains the student-facing attendance monitoring feature. It focuses on how the StudentAttendance component displays a student’s check-in/check-out history, summarizes presence for the current day, and renders status indicators such as present, late, still in school, or no show. It also documents the data model used by the Supabase query, UI patterns for calendars/history views, responsive design, error handling, accessibility considerations, and performance techniques for large datasets.

## Project Structure
The attendance page is implemented as a Next.js client component under the student portal routes:
- Route entry: app/(student)/attendance/page.jsx
- Feature component: src/pages_components/StudentAttendance.jsx
- Data client: src/supabaseClient.js
- Shared styles: src/styles/AdminPages.css
- Context provider: src/components/StudentShell.jsx (provides student scope)
- Utilities: src/pages_components/StudentResourceKit.jsx (normalization helper)

```mermaid
graph TB
A["Next.js Route<br/>app/(student)/attendance/page.jsx"] --> B["StudentAttendance Component<br/>src/pages_components/StudentAttendance.jsx"]
B --> C["Supabase Client<br/>src/supabaseClient.js"]
B --> D["Student Context<br/>src/components/StudentShell.jsx"]
B --> E["Styles<br/>src/styles/AdminPages.css"]
B --> F["Normalization Helper<br/>src/pages_components/StudentResourceKit.jsx"]
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/attendance/page.jsx#L1-L8)
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)
- [StudentResourceKit.jsx:14-16](file://src/pages_components/StudentResourceKit.jsx#L14-L16)

**Section sources**
- [page.jsx:1-8](file://app/(student)/attendance/page.jsx#L1-L8)
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)
- [StudentResourceKit.jsx:14-16](file://src/pages_components/StudentResourceKit.jsx#L14-L16)

## Core Components
- StudentAttendance: Renders the attendance history table, summary pill, and current-day status banner. It fetches records from Supabase filtered by class and scoped to the logged-in student using name normalization.
- StudentShell: Provides the signed-in student context (name, class, term/session), which drives filtering and display.
- Supabase client: Configured via environment variables to connect to the backend database.
- Styles: Shared design system classes for cards, tables, badges, loading states, and dark mode.

Key responsibilities:
- Fetch last 365 days of attendance for the student’s class
- Filter results to the current student by normalized name
- Compute “present” count and “still in school” state for today
- Render status badges based on status field or derived logic

**Section sources**
- [StudentAttendance.jsx:12-38](file://src/pages_components/StudentAttendance.jsx#L12-L38)
- [StudentAttendance.jsx:40-44](file://src/pages_components/StudentAttendance.jsx#L40-L44)
- [StudentAttendance.jsx:45-99](file://src/pages_components/StudentAttendance.jsx#L45-L99)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [AdminPages.css:193-213](file://src/styles/AdminPages.css#L193-L213)
- [AdminPages.css:373-412](file://src/styles/AdminPages.css#L373-L412)
- [AdminPages.css:429-464](file://src/styles/AdminPages.css#L429-L464)

## Architecture Overview
The attendance flow uses a client-side data fetch pattern with React effects and Supabase queries. The route mounts the StudentAttendance component, which reads the student context and performs a single query per mount (or when dependencies change). Results are filtered client-side to ensure privacy and correctness.

```mermaid
sequenceDiagram
participant U as "User"
participant R as "Next.js Route<br/>attendance/page.jsx"
participant C as "StudentAttendance<br/>StudentAttendance.jsx"
participant S as "StudentContext<br/>StudentShell.jsx"
participant DB as "Supabase<br/>jmis_attendance"
U->>R : Navigate to /attendance
R->>C : Render <StudentAttendance />
C->>S : Read student.name, student.class
C->>DB : SELECT date, check_in_time, check_out_time, status<br/>WHERE class = ? ORDER BY date DESC LIMIT 365
DB-->>C : Rows[]
C->>C : Filter rows by normalized student_name == normalized student.name
C->>C : Compute present count and "still in school" flag
C-->>U : Render history table + summary
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/attendance/page.jsx#L1-L8)
- [StudentAttendance.jsx:18-38](file://src/pages_components/StudentAttendance.jsx#L18-L38)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### StudentAttendance Component
Responsibilities:
- Load attendance records for the student’s class
- Filter to the current student using normalized names
- Display summary pill with total present days
- Show a banner indicating if the student is currently signed in
- Render a scrollable table with date, sign-in time, sign-out time, and status badge

Data fetching and filtering:
- Query fields: date, check_in_time, check_out_time, status
- Filters: class equals student.class; order by date descending; limit 365
- Client-side filter: normalize(r.student_name) === normalize(student.name)

Status rendering:
- If status field exists: render as-present/late/absent with color-coded badges
- Else derive: present if check_in_time exists; otherwise no show
- Today’s “still in” indicator: check_in_time present and check_out_time absent for today’s date

Error and loading states:
- Loading spinner while fetching
- Error card with message on failure
- Empty state when no records exist

Accessibility and UX:
- Uses semantic table structure for screen readers
- Clear headings and descriptive text
- Color-coded badges complemented by text labels for color-blind users

```mermaid
flowchart TD
Start(["Mount StudentAttendance"]) --> CheckScope{"Has student.name?"}
CheckScope --> |No| End(["Render nothing"])
CheckScope --> |Yes| Fetch["Query jmis_attendance<br/>by class, order desc, limit 365"]
Fetch --> Filter["Filter by normalized student_name"]
Filter --> Compute["Compute present count<br/>and 'still in' flag"]
Compute --> Render{"Rows length?"}
Render --> |0| Empty["Show empty state"]
Render --> |>0| Table["Render history table<br/>with badges"]
Table --> End
Empty --> End
```

**Diagram sources**
- [StudentAttendance.jsx:18-38](file://src/pages_components/StudentAttendance.jsx#L18-L38)
- [StudentAttendance.jsx:40-44](file://src/pages_components/StudentAttendance.jsx#L40-L44)
- [StudentAttendance.jsx:67-99](file://src/pages_components/StudentAttendance.jsx#L67-L99)

**Section sources**
- [StudentAttendance.jsx:12-38](file://src/pages_components/StudentAttendance.jsx#L12-L38)
- [StudentAttendance.jsx:40-44](file://src/pages_components/StudentAttendance.jsx#L40-L44)
- [StudentAttendance.jsx:45-99](file://src/pages_components/StudentAttendance.jsx#L45-L99)

### Data Model and Database Schema Relationships
Observed fields from the query:
- Table: jmis_attendance
- Columns: date, check_in_time, check_out_time, status, student_name, class

Relationships inferred from usage:
- Each row represents one daily attendance record for a student
- class links the record to a class roster
- student_name identifies the student within that class
- date serves as the primary key dimension for history views
- check_in_time and check_out_time capture gate scan times
- status encodes present/late/absent semantics

Example data structures (conceptual):
- Attendance row: { date, check_in_time, check_out_time, status, student_name, class }
- Student context: { name, class, term, session }

Note: These structures are derived from the component’s query and rendering logic.

**Section sources**
- [StudentAttendance.jsx:23-31](file://src/pages_components/StudentAttendance.jsx#L23-L31)
- [StudentAttendance.jsx:77-95](file://src/pages_components/StudentAttendance.jsx#L77-L95)

### UI Components and Patterns
- Header with title icon and subtitle describing gate scanning
- Summary pill showing total present days
- Status banner indicating current sign-in state
- History table with columns: Date, Sign in, Sign out, Status
- Badges for status: present (green), late (amber), absent/danger (red), neutral (gray)
- Loading spinner and empty state messages
- Responsive table wrapper enabling horizontal scrolling on small screens

Responsive behavior:
- Tables wrapped in a container that scrolls horizontally on narrow viewports
- Cards and pills wrap flexibly
- Dark mode support via CSS variables

**Section sources**
- [StudentAttendance.jsx:45-99](file://src/pages_components/StudentAttendance.jsx#L45-L99)
- [AdminPages.css:18-25](file://src/styles/AdminPages.css#L18-L25)
- [AdminPages.css:74-103](file://src/styles/AdminPages.css#L74-L103)
- [AdminPages.css:373-412](file://src/styles/AdminPages.css#L373-L412)
- [AdminPages.css:429-464](file://src/styles/AdminPages.css#L429-L464)
- [AdminPages.css:725-800](file://src/styles/AdminPages.css#L725-L800)

### Integration with Supabase
- Client initialization via environment variables for URL and anon key
- Query pattern: select specific columns, filter by class, order by date descending, limit to 365
- No real-time subscriptions are used in this component; data is fetched on mount or dependency changes

Environment configuration:
- NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY exposed to the client

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [StudentAttendance.jsx:23-28](file://src/pages_components/StudentAttendance.jsx#L23-L28)

### Accessibility Considerations
- Semantic HTML table with headers improves screen reader navigation
- Status badges include both color and text labels for clarity
- Descriptive headings and subtitles aid orientation
- Focus styles are provided by shared input/button styles where applicable

[No sources needed since this section provides general guidance]

## Dependency Analysis
High-level dependencies:
- Route depends on StudentAttendance component
- StudentAttendance depends on:
  - StudentContext (from StudentShell)
  - Supabase client
  - Normalization helper
  - Shared styles

```mermaid
graph LR
Route["attendance/page.jsx"] --> Comp["StudentAttendance.jsx"]
Comp --> Ctx["StudentShell.jsx"]
Comp --> SB["supabaseClient.js"]
Comp --> Util["StudentResourceKit.jsx"]
Comp --> CSS["AdminPages.css"]
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/attendance/page.jsx#L1-L8)
- [StudentAttendance.jsx:1-9](file://src/pages_components/StudentAttendance.jsx#L1-L9)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentResourceKit.jsx:14-16](file://src/pages_components/StudentResourceKit.jsx#L14-L16)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

**Section sources**
- [page.jsx:1-8](file://app/(student)/attendance/page.jsx#L1-L8)
- [StudentAttendance.jsx:1-9](file://src/pages_components/StudentAttendance.jsx#L1-L9)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentResourceKit.jsx:14-16](file://src/pages_components/StudentResourceKit.jsx#L14-L16)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

## Performance Considerations
Current implementation:
- Limits query to 365 rows and orders by date descending
- Filters client-side by normalized student_name to ensure correct scoping
- Uses minimal column selection to reduce payload size

Optimization opportunities for large datasets:
- Server-side filtering by student_name via Supabase RLS or RPC to avoid client-side filtering
- Pagination or virtualized list for long histories
- Debounced re-fetch on context changes to avoid redundant queries
- Indexing recommendations for jmis_attendance:
  - Composite index on (class, date DESC)
  - Index on student_name for server-side filtering
- Consider caching strategies (e.g., SWR or React Query) to reduce network calls

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and handling:
- Network or auth errors: displayed in an error card with message
- Missing student context: component does not fetch until student.name is available
- Empty dataset: shows empty state message
- Current day status: correctly reflects “still in” when check_in_time exists without check_out_time

Debugging steps:
- Verify environment variables for Supabase URL and anon key
- Confirm student context contains name and class
- Inspect browser network tab for Supabase request/response
- Validate table schema includes expected columns

**Section sources**
- [StudentAttendance.jsx:18-38](file://src/pages_components/StudentAttendance.jsx#L18-L38)
- [StudentAttendance.jsx:67-73](file://src/pages_components/StudentAttendance.jsx#L67-L73)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Conclusion
The StudentAttendance component provides a clear, accessible view of a student’s attendance history with concise summaries and status indicators. It integrates with Supabase using efficient queries and client-side filtering, styled with a consistent design system. For larger datasets, consider server-side filtering, pagination, and indexing to improve performance. The current approach balances simplicity and usability for typical classroom sizes.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Example Data Structures (Conceptual)
- Attendance row:
  - date: string (YYYY-MM-DD)
  - check_in_time: datetime or null
  - check_out_time: datetime or null
  - status: "present" | "late" | "absent" or null
  - student_name: string
  - class: string
- Student context:
  - name: string
  - class: string
  - term: string (optional)
  - session: string (optional)

[No sources needed since this section provides conceptual examples]