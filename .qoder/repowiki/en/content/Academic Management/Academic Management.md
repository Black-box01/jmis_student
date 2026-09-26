# Academic Management

<cite>
**Referenced Files in This Document**
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [StudentAssignments.jsx](file://src/pages_components/StudentAssignments.jsx)
- [StudentAttendance.jsx](file://src/pages_components/StudentAttendance.jsx)
- [StudentResultCheck.jsx](file://src/pages_components/StudentResultCheck.jsx)
- [StudentLessonPlans.jsx](file://src/pages_components/StudentLessonPlans.jsx)
- [StudentNotes.jsx](file://src/pages_components/StudentNotes.jsx)
- [StudentSchemeOfWork.jsx](file://src/pages_components/StudentSchemeOfWork.jsx)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [supabaseClient.js](file://src/supabaseClient.js)
- [assignments page.jsx](file://app/(student)/assignments/page.jsx)
- [attendance page.jsx](file://app/(student)/attendance/page.jsx)
- [results page.jsx](file://app/(student)/results/page.jsx)
- [lesson_plans page.jsx](file://app/(student)/lesson_plans/page.jsx)
- [notes page.jsx](file://app/(student)/notes/page.jsx)
- [scheme_of_work page.jsx](file://app/(student)/scheme_of_work/page.jsx)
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
This document explains the academic management subsystem for students, covering assignments, attendance, results, lesson plans, notes, and scheme of work. It focuses on how a shared factory pattern creates consistent read-only resource pages, how data is fetched from Supabase, how loading and error states are handled, and how responsive tables and cards render large datasets. It also provides guidance on extending the system with new academic resources and outlines user interaction flows, validation, and performance considerations.

## Project Structure
The student portal routes under app/(student) delegate to reusable page components located in src/pages_components. Each academic feature has:
- A thin Next.js route that imports and renders a page component
- A page component that either uses the shared StudentResourceKit factory or implements custom logic (e.g., attendance, results)
- Shared UI styles and context provided by the StudentShell

```mermaid
graph TB
subgraph "Routes"
R1["assignments/page.jsx"]
R2["attendance/page.jsx"]
R3["results/page.jsx"]
R4["lesson_plans/page.jsx"]
R5["notes/page.jsx"]
R6["scheme_of_work/page.jsx"]
end
subgraph "Pages"
P1["StudentAssignments.jsx"]
P2["StudentAttendance.jsx"]
P3["StudentResultCheck.jsx"]
P4["StudentLessonPlans.jsx"]
P5["StudentNotes.jsx"]
P6["StudentSchemeOfWork.jsx"]
end
subgraph "Shared"
F["StudentResourceKit.jsx"]
S["StudentShell.jsx"]
C["supabaseClient.js"]
end
R1 --> P1
R2 --> P2
R3 --> P3
R4 --> P4
R5 --> P5
R6 --> P6
P1 --> F
P4 --> F
P5 --> F
P6 --> F
P2 --> S
P3 --> S
P1 --> C
P2 --> C
P3 --> C
P4 --> C
P5 --> C
P6 --> C
```

**Diagram sources**
- [assignments page.jsx:1-8](file://app/(student)/assignments/page.jsx#L1-L8)
- [attendance page.jsx:1-8](file://app/(student)/attendance/page.jsx#L1-L8)
- [results page.jsx:1-8](file://app/(student)/results/page.jsx#L1-L8)
- [lesson_plans page.jsx:1-8](file://app/(student)/lesson_plans/page.jsx#L1-L8)
- [notes page.jsx:1-8](file://app/(student)/notes/page.jsx#L1-L8)
- [scheme_of_work page.jsx:1-8](file://app/(student)/scheme_of_work/page.jsx#L1-L8)
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [StudentResultCheck.jsx:1-204](file://src/pages_components/StudentResultCheck.jsx#L1-L204)
- [StudentLessonPlans.jsx:1-20](file://src/pages_components/StudentLessonPlans.jsx#L1-L20)
- [StudentNotes.jsx:1-20](file://src/pages_components/StudentNotes.jsx#L1-L20)
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [assignments page.jsx:1-8](file://app/(student)/assignments/page.jsx#L1-L8)
- [attendance page.jsx:1-8](file://app/(student)/attendance/page.jsx#L1-L8)
- [results page.jsx:1-8](file://app/(student)/results/page.jsx#L1-L8)
- [lesson_plans page.jsx:1-8](file://app/(student)/lesson_plans/page.jsx#L1-L8)
- [notes page.jsx:1-8](file://app/(student)/notes/page.jsx#L1-L8)
- [scheme_of_work page.jsx:1-8](file://app/(student)/scheme_of_work/page.jsx#L1-L8)
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)

## Core Components
- StudentResourceKit factory: Produces a consistent read-only resource page scoped to the signed-in learner. It fetches rows from a configured Supabase table filtered by class, optionally personalizes by student name, and renders either a responsive table or card layout based on configuration.
- StudentShell: Provides authentication state, navigation, and a context object containing the current student, term, session, and settings used across pages.
- Feature pages:
  - Assignments: Card view showing title, subject/type, due date, instructions, and optional attachment link.
  - Attendance: Custom page fetching gate check-in/out history, computing present count and “still in school” status.
  - Results: Token-gated result lookup with term selection, fallback to archived results, and navigation to a printable result card.
  - Lesson Plans: Card view of weekly coverage with objectives and content.
  - Notes: Card view of teacher-shared notes with optional file links.
  - Scheme of Work: Card view of curriculum topics with optional files.

Key responsibilities:
- Data fetching via Supabase client with class scoping and limits
- Normalization helpers for robust matching (e.g., class/student name)
- Consistent header, empty, loading, and error states
- Responsive rendering using shared CSS classes

**Section sources**
- [StudentResourceKit.jsx:31-158](file://src/pages_components/StudentResourceKit.jsx#L31-L158)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentAttendance.jsx:10-103](file://src/pages_components/StudentAttendance.jsx#L10-L103)
- [StudentResultCheck.jsx:18-204](file://src/pages_components/StudentResultCheck.jsx#L18-L204)
- [StudentLessonPlans.jsx:7-19](file://src/pages_components/StudentLessonPlans.jsx#L7-L19)
- [StudentNotes.jsx:7-19](file://src/pages_components/StudentNotes.jsx#L7-L19)
- [StudentSchemeOfWork.jsx:7-19](file://src/pages_components/StudentSchemeOfWork.jsx#L7-L19)
- [StudentShell.jsx:29-46](file://src/components/StudentShell.jsx#L29-L46)

## Architecture Overview
The academic subsystem follows a layered approach:
- Routes: Thin Next.js pages import feature components
- Feature components: Either use the shared factory or implement custom logic
- Shared utilities: StudentResourceKit for uniform data fetching and rendering; StudentShell for context and navigation
- Data layer: Supabase client configured via environment variables

```mermaid
sequenceDiagram
participant U as "User"
participant Route as "Next.js Route"
participant Page as "Feature Page"
participant Kit as "StudentResourceKit"
participant Shell as "StudentShell Context"
participant SB as "Supabase Client"
U->>Route : Navigate to /assignments
Route->>Page : Render StudentAssignments
Page->>Shell : Read student scope (class, term, session)
Page->>Kit : makeStudentResourcePage(config)
Kit->>SB : SELECT * FROM jmis_assignments WHERE class = ? ORDER BY created_at DESC LIMIT 400
SB-->>Kit : Rows
Kit-->>Page : Render cards/table with headers, loading, empty, errors
Page-->>U : Display assignments
```

**Diagram sources**
- [assignments page.jsx:1-8](file://app/(student)/assignments/page.jsx#L1-L8)
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### StudentResourceKit Factory
Responsibilities:
- Reads the signed-in student from context
- Fetches rows from a configured Supabase table, filtering by class and ordering by creation time with a limit
- Optionally filters by normalized student name for personal records
- Renders a consistent header, action pill with item count, and body in either table or cards mode
- Handles loading, empty, and error states uniformly

Data flow:
- On mount (or when student changes), setRows(null) and setErr("")
- Query Supabase, apply personal filter if enabled
- Update state only if still active (cleanup guard)
- Render appropriate UI branch

Extensibility:
- Add a new academic resource by calling makeStudentResourcePage with a config specifying table, title, icon, layout, columns or card functions, and optional personal flag

```mermaid
flowchart TD
Start(["Component Mount"]) --> CheckScope{"Has student.class?"}
CheckScope --> |No| End(["Render nothing until scope ready"])
CheckScope --> |Yes| Fetch["Query Supabase<br/>table=... where class=? order by created_at desc limit 400"]
Fetch --> ApplyPersonal{"personal flag?"}
ApplyPersonal --> |Yes| Filter["Filter by normalized student_name"]
ApplyPersonal --> |No| SkipFilter["Skip personal filter"]
Filter --> SetState["setRows(list)"]
SkipFilter --> SetState
SetState --> Render{"err? rows==null? rows==0?"}
Render --> |err| ShowError["Show error card"]
Render --> |loading| ShowLoading["Show spinner"]
Render --> |empty| ShowEmpty["Show empty message"]
Render --> |cards| RenderCards["Render cards with title/meta/body/file"]
Render --> |table| RenderTable["Render responsive table"]
```

**Diagram sources**
- [StudentResourceKit.jsx:44-76](file://src/pages_components/StudentResourceKit.jsx#L44-L76)
- [StudentResourceKit.jsx:78-153](file://src/pages_components/StudentResourceKit.jsx#L78-L153)

**Section sources**
- [StudentResourceKit.jsx:14-20](file://src/pages_components/StudentResourceKit.jsx#L14-L20)
- [StudentResourceKit.jsx:31-158](file://src/pages_components/StudentResourceKit.jsx#L31-L158)

### Assignments
- Uses the factory with layout "cards"
- Displays title, subject/type, due date, instructions, and optional attachment URL
- Scopes data to the student’s class and orders by newest first

User interaction:
- View assignment details and open attachments in a new tab

Performance:
- Limited to 400 rows per load; consider pagination if dataset grows significantly

**Section sources**
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

### Attendance
- Custom implementation reads gate attendance records for the student’s class
- Filters to the student’s own entries using normalized name comparison
- Computes present count and “still in school” status for today
- Shows sign-in/sign-out times and derived status badges

User interaction:
- Read-only view of historical attendance and current presence

Validation:
- Requires student.name to be present before querying

Performance:
- Limits to 365 days of history; suitable for annual review

**Section sources**
- [StudentAttendance.jsx:10-103](file://src/pages_components/StudentAttendance.jsx#L10-L103)

### Results
- Token-gated result checking independent of portal login
- Validates form inputs (name, token, result type, selected term)
- Queries active results; falls back to archived results if not found
- Stores result and passport data in localStorage and navigates to a printable result card
- Honors global settings: lock flag and earliest available date

User interaction flow:
- Enter name and access token
- Select result type and term
- Verify credentials and navigate to result card

Error handling:
- Toast messages for validation and errors
- Graceful handling of missing passport image

**Section sources**
- [StudentResultCheck.jsx:18-204](file://src/pages_components/StudentResultCheck.jsx#L18-L204)

### Lesson Plans
- Uses the factory with layout "cards"
- Displays subject and week, term, approval status, objectives, and content

**Section sources**
- [StudentLessonPlans.jsx:7-19](file://src/pages_components/StudentLessonPlans.jsx#L7-L19)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

### Notes
- Uses the factory with layout "cards"
- Displays title, subject, term, uploader, content, and optional file link

**Section sources**
- [StudentNotes.jsx:7-19](file://src/pages_components/StudentNotes.jsx#L7-L19)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

### Scheme of Work
- Uses the factory with layout "cards"
- Displays topic or subject scheme, subject, term, content, and optional file link

**Section sources**
- [StudentSchemeOfWork.jsx:7-19](file://src/pages_components/StudentSchemeOfWork.jsx#L7-L19)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

## Dependency Analysis
- All feature pages depend on StudentShell context for student identity and metadata
- Resource pages built with StudentResourceKit depend on:
  - supabaseClient for database queries
  - Shared styles for consistent UI
- Results page additionally depends on router and toast for navigation and feedback
- Attendance and results perform additional client-side filtering/validation beyond class scoping

```mermaid
graph LR
Shell["StudentShell.jsx"] --> RK["StudentResourceKit.jsx"]
Shell --> Att["StudentAttendance.jsx"]
Shell --> Res["StudentResultCheck.jsx"]
RK --> Asg["StudentAssignments.jsx"]
RK --> Lp["StudentLessonPlans.jsx"]
RK --> Nt["StudentNotes.jsx"]
RK --> Sow["StudentSchemeOfWork.jsx"]
RK --> SB["supabaseClient.js"]
Att --> SB
Res --> SB
```

**Diagram sources**
- [StudentShell.jsx:29-46](file://src/components/StudentShell.jsx#L29-L46)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [StudentResultCheck.jsx:1-204](file://src/pages_components/StudentResultCheck.jsx#L1-L204)
- [StudentLessonPlans.jsx:1-20](file://src/pages_components/StudentLessonPlans.jsx#L1-L20)
- [StudentNotes.jsx:1-20](file://src/pages_components/StudentNotes.jsx#L1-L20)
- [StudentSchemeOfWork.jsx:1-20](file://src/pages_components/StudentSchemeOfWork.jsx#L1-L20)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)
- [StudentResultCheck.jsx:52-120](file://src/pages_components/StudentResultCheck.jsx#L52-L120)

## Performance Considerations
- Dataset size:
  - ResourceKit limits queries to 400 rows; Attendance limits to 365 days. For larger datasets, implement server-side pagination or incremental loading.
- Filtering strategy:
  - Class-level filtering is enforced at the database level for efficiency. Personal name filtering is done client-side after retrieval; ensure indexes on class and student_name fields.
- Rendering:
  - Cards layout is more memory-friendly for many items than dense tables; choose layout based on expected row counts.
- Network:
  - Avoid redundant re-fetches by relying on stable dependencies in useEffect hooks. The cleanup guard prevents stale updates.
- Storage:
  - Results page stores payload in localStorage; ensure keys remain small and clear them when no longer needed.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No data shown:
  - Ensure the student’s class matches records in the target table
  - For personal views, verify student_name normalization matches stored values
- Loading indefinitely:
  - Check network connectivity and Supabase credentials
  - Confirm that the route is inside the StudentShell context so student scope is available
- Errors displayed:
  - Review toast messages and console logs for specific error codes
  - For results, invalid tokens or missing records trigger informative toasts; verify token and term selection
- Attendance shows “No show”:
  - Gate scans must occur; absence indicates no scan recorded for that day

**Section sources**
- [StudentResourceKit.jsx:70-72](file://src/pages_components/StudentResourceKit.jsx#L70-L72)
- [StudentAttendance.jsx:30-34](file://src/pages_components/StudentAttendance.jsx#L30-L34)
- [StudentResultCheck.jsx:71-92](file://src/pages_components/StudentResultCheck.jsx#L71-L92)
- [StudentShell.jsx:79-83](file://src/components/StudentShell.jsx#L79-L83)

## Conclusion
The academic management subsystem leverages a shared factory to deliver consistent, secure, and scalable read-only views for assignments, lesson plans, notes, and scheme of work. Attendance and results provide specialized flows with robust validation, fallbacks, and user feedback. By following the established patterns—class-scoped queries, normalized matching, and standardized UI states—you can extend the system with new academic resources quickly while maintaining performance and usability.