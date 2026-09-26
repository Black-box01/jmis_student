# Lesson Plans Access

<cite>
**Referenced Files in This Document**
- [StudentLessonPlans.jsx](file://src/pages_components/StudentLessonPlans.jsx)
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [page.jsx](file://app/(student)/lesson_plans/page.jsx)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [supabaseClient.js](file://src/supabaseClient.js)
- [AdminPages.css](file://src/styles/AdminPages.css)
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
10. [Appendices](#appendices)

## Introduction
This document explains the lesson plans access system for students, focusing on how structured lesson content is displayed and navigated. It covers the StudentLessonPlans component architecture, curriculum organization by subjects and topics, hierarchical structure across weeks and terms, UI patterns for navigation and supplementary materials, Supabase integration, data models, responsive layouts, performance considerations, and guidance for teachers to structure lesson plans effectively.

## Project Structure
The lesson plans feature is implemented as a Next.js client-side page that renders a reusable resource page generator configured for lesson coverage data. The key files are:
- Route entry point for the lesson plans page
- Lesson plans configuration using a shared resource page factory
- Shared resource page factory handling data fetching, rendering, and file links
- Application shell providing navigation and student context
- Supabase client initialization
- Shared styles for cards, tables, buttons, and responsive layout

```mermaid
graph TB
A["Route<br/>app/(student)/lesson_plans/page.jsx"] --> B["Lesson Plans Page<br/>src/pages_components/StudentLessonPlans.jsx"]
B --> C["Resource Kit Factory<br/>src/pages_components/StudentResourceKit.jsx"]
C --> D["Supabase Client<br/>src/supabaseClient.js"]
E["Student Shell & Navigation<br/>src/components/StudentShell.jsx"] --> A
F["Shared Styles<br/>src/styles/AdminPages.css"] --> C
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/lesson_plans/page.jsx#L1-L8)
- [StudentLessonPlans.jsx:1-19](file://src/pages_components/StudentLessonPlans.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

**Section sources**
- [page.jsx:1-8](file://app/(student)/lesson_plans/page.jsx#L1-L8)
- [StudentLessonPlans.jsx:1-19](file://src/pages_components/StudentLessonPlans.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

## Core Components
- StudentLessonPlans: Declares the lesson plans view with card-based layout, title/meta/body renderers, and an empty state message.
- StudentResourceKit.makeStudentResourcePage: A factory that creates a read-only resource page scoped to the signed-in student, handles Supabase queries, error/loading states, and renders either cards or table views.
- StudentShell: Provides navigation, student context (including class, session, term), and overall portal shell.
- supabaseClient: Initializes the Supabase client using environment variables.

Key responsibilities:
- Data fetching: Scoped by student class; ordered by creation date; limited to a maximum number of rows.
- Rendering: Supports two layouts—cards and table—with customizable title, meta, body, and optional file link per row.
- Contextual metadata: Displays current class, session, and term in headers.

**Section sources**
- [StudentLessonPlans.jsx:1-19](file://src/pages_components/StudentLessonPlans.jsx#L1-L19)
- [StudentResourceKit.jsx:31-158](file://src/pages_components/StudentResourceKit.jsx#L31-L158)
- [StudentShell.jsx:29-46](file://src/components/StudentShell.jsx#L29-L46)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Architecture Overview
The lesson plans access flow uses a layered approach:
- Routing layer: Next.js route renders the lesson plans page component.
- Presentation layer: StudentLessonPlans configures the card layout and field renderers.
- Reusable component layer: StudentResourceKit manages data fetching, state, and rendering logic.
- Data layer: Supabase client fetches records from the lesson plans table filtered by the student’s class.
- Shell layer: StudentShell provides navigation and contextual information (class, session, term).

```mermaid
sequenceDiagram
participant User as "Student"
participant Route as "Next.js Route<br/>lesson_plans/page.jsx"
participant Page as "StudentLessonPlans"
participant Kit as "StudentResourceKit"
participant SB as "Supabase Client"
participant DB as "Database<br/>jmis_lesson_plans"
User->>Route : Navigate to /lesson_plans
Route->>Page : Render lesson plans page
Page->>Kit : makeStudentResourcePage(config)
Kit->>SB : Query jmis_lesson_plans where class = student.class
SB->>DB : SELECT * ORDER BY created_at DESC LIMIT 400
DB-->>SB : Rows[]
SB-->>Kit : Data + Error
Kit-->>Page : Rows[] or Error
Page-->>User : Cards with subject/week, term, objectives/content
```

**Diagram sources**
- [page.jsx:1-8](file://app/(student)/lesson_plans/page.jsx#L1-L8)
- [StudentLessonPlans.jsx:1-19](file://src/pages_components/StudentLessonPlans.jsx#L1-L19)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### StudentLessonPlans Component
Purpose:
- Configures the lesson plans view as a card-based list showing what has been taught week by week.
- Renders each card with:
  - Title combining subject and optional week.
  - Meta including term and approval status when applicable.
  - Body combining objectives and content fields.

Data model assumptions inferred from renderers:
- Fields used: subject, week, term, review_status, objectives, content.
- Optional fields: week and review_status may be absent; body concatenates objectives and content if present.

UI behavior:
- Empty state message when no records exist for the student’s class.
- Card layout optimized for readability and quick scanning.

```mermaid
flowchart TD
Start(["Render StudentLessonPlans"]) --> Config["Configure card renderers:<br/>title, meta, body"]
Config --> Fetch["Fetch rows via Resource Kit"]
Fetch --> RenderCards{"Rows available?"}
RenderCards --> |Yes| ShowCard["Show card with subject/week,<br/>term/approval, objectives/content"]
RenderCards --> |No| ShowEmpty["Show empty message"]
ShowCard --> End(["End"])
ShowEmpty --> End
```

**Diagram sources**
- [StudentLessonPlans.jsx:8-18](file://src/pages_components/StudentLessonPlans.jsx#L8-L18)
- [StudentResourceKit.jsx:107-129](file://src/pages_components/StudentResourceKit.jsx#L107-L129)

**Section sources**
- [StudentLessonPlans.jsx:1-19](file://src/pages_components/StudentLessonPlans.jsx#L1-L19)

### StudentResourceKit Factory
Responsibilities:
- Creates a read-only resource page component scoped to the signed-in student.
- Handles loading, error, and empty states.
- Queries Supabase with filters based on student context.
- Renders either cards or table depending on configuration.

Key behaviors:
- Data fetching:
  - Filters by student.class.
  - Orders by created_at descending.
  - Limits results to 400 rows.
- Personalization:
  - Optional personal filter by student name normalization.
- Rendering:
  - Cards mode: title, meta, body, and optional file link.
  - Table mode: columns with label and render functions.

```mermaid
classDiagram
class MakeStudentResourcePage {
+config.table
+config.empty
+config.icon
+config.personal
+config.layout
+config.card.title(row)
+config.card.meta(row)
+config.card.body(row)
+config.card.file(row)
+render()
}
class StudentResource {
+rows
+err
+useEffect()
+header()
+body()
}
MakeStudentResourcePage --> StudentResource : "returns"
```

**Diagram sources**
- [StudentResourceKit.jsx:31-158](file://src/pages_components/StudentResourceKit.jsx#L31-L158)

**Section sources**
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

### StudentShell and Navigation
Navigation:
- The student portal sidebar includes a “Lesson Coverage” link pointing to /lesson_plans.
- Active state highlighting based on pathname.

Context:
- Provides student object with class, session, and term.
- Used by resource pages to scope data and display contextual metadata.

```mermaid
graph LR
Nav["Sidebar Navigation"] --> LP["/lesson_plans"]
LP --> Page["StudentLessonPlans"]
Shell["StudentShell"] --> Context["StudentContext<br/>class/session/term"]
Context --> Page
```

**Diagram sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [StudentShell.jsx:138-190](file://src/components/StudentShell.jsx#L138-L190)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

### Supabase Integration
Initialization:
- Uses environment variables NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.

Querying:
- Reads from jmis_lesson_plans table.
- Filters by student.class.
- Orders by created_at descending.
- Limits to 400 rows.

Error handling:
- Errors are caught and set into local state for display.

```mermaid
flowchart TD
Init["Create Supabase Client"] --> Query["Select * from jmis_lesson_plans"]
Query --> Filter["Filter by class = student.class"]
Filter --> Order["Order by created_at DESC"]
Order --> Limit["Limit 400"]
Limit --> Handle["Handle data/error"]
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)

### UI Patterns and Responsive Layouts
- Cards layout:
  - Each lesson plan appears as a card with a header containing title and meta, and a body with objectives and content.
  - Optional file link button for supplementary materials.
- Table layout:
  - Generic tabular view with configurable columns and renderers.
- Styling:
  - Shared design system includes cards, buttons, pills, badges, and dark theme support.
  - Responsive grid and spacing ensure usability on mobile and desktop.

```mermaid
flowchart TD
Data["Row Object"] --> Title["Title Renderer"]
Data --> Meta["Meta Renderer"]
Data --> Body["Body Renderer"]
Data --> File["File Link Renderer"]
Title --> Card["Card Component"]
Meta --> Card
Body --> Card
File --> Card
Card --> View["Responsive Layout<br/>Cards/Table"]
```

**Diagram sources**
- [StudentResourceKit.jsx:107-129](file://src/pages_components/StudentResourceKit.jsx#L107-L129)
- [AdminPages.css:192-249](file://src/styles/AdminPages.css#L192-L249)

**Section sources**
- [StudentResourceKit.jsx:107-150](file://src/pages_components/StudentResourceKit.jsx#L107-L150)
- [AdminPages.css:192-249](file://src/styles/AdminPages.css#L192-L249)

## Dependency Analysis
- StudentLessonPlans depends on StudentResourceKit for data fetching and rendering.
- StudentResourceKit depends on StudentShell context for student class and on Supabase client for data retrieval.
- StudentShell provides navigation and context consumed by resource pages.
- AdminPages.css provides shared styling for cards, tables, and responsive behavior.

```mermaid
graph TB
LP["StudentLessonPlans.jsx"] --> RK["StudentResourceKit.jsx"]
RK --> SS["StudentShell.jsx"]
RK --> SC["supabaseClient.js"]
RK --> CSS["AdminPages.css"]
```

**Diagram sources**
- [StudentLessonPlans.jsx:1-19](file://src/pages_components/StudentLessonPlans.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

**Section sources**
- [StudentLessonPlans.jsx:1-19](file://src/pages_components/StudentLessonPlans.jsx#L1-L19)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

## Performance Considerations
Current implementation characteristics:
- Data fetching:
  - Loads up to 400 rows per query, ordered by creation date.
  - No pagination or infinite scroll.
- Rendering:
  - Renders all rows in memory; no virtualization.
- Caching:
  - No explicit caching strategy beyond React state.
- Offline access:
  - Not implemented; relies on live network requests.

Recommendations for large datasets:
- Pagination or virtualized lists to reduce DOM size.
- Debounced search/filtering to improve interactivity.
- Local caching with IndexedDB or service worker for offline access.
- Lazy loading of rich content and attachments.
- Server-side filtering and sorting to minimize payload size.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No data displayed:
  - Verify student.class matches records in jmis_lesson_plans.
  - Check Supabase URL and anon key environment variables.
- Error messages:
  - Inspect error state rendered by the resource kit and validate network connectivity.
- Empty state:
  - Ensure teachers have published lesson plans for the student’s class.
- File links not opening:
  - Confirm file_url is valid and accessible.

Operational checks:
- Confirm the route /lesson_plans is correctly mapped and imports the page component.
- Validate that StudentShell provides the expected context values (class, session, term).

**Section sources**
- [StudentResourceKit.jsx:50-76](file://src/pages_components/StudentResourceKit.jsx#L50-L76)
- [StudentResourceKit.jsx:97-106](file://src/pages_components/StudentResourceKit.jsx#L97-L106)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Conclusion
The lesson plans access system provides a clear, card-based interface for students to explore structured lesson content organized by subjects, weeks, and terms. It leverages a reusable resource page factory for consistent data fetching and rendering, integrates with Supabase for real-time data retrieval, and supports supplementary materials through file links. For improved scalability and offline capabilities, consider implementing pagination, virtualization, caching, and service workers. Teachers should structure lesson plans with clear subjects, weeks, terms, objectives, and content to maximize student comprehension and accessibility.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Lesson Plan Data Model
Inferred fields from renderers and queries:
- id: Unique identifier for each record.
- subject: Subject name associated with the lesson plan.
- week: Optional week number or identifier.
- term: Term label (e.g., 1st term).
- review_status: Approval status (e.g., approved).
- objectives: Learning objectives text.
- content: Lesson content text.
- file_url: Optional attachment URL for supplementary materials.
- created_at: Timestamp used for ordering.

Example data structure (conceptual):
- { id, subject, week, term, review_status, objectives, content, file_url, created_at }

[No sources needed since this section describes conceptual model derived from usage]

### Navigation Patterns
- Sidebar navigation includes “Lesson Coverage” linking to /lesson_plans.
- Active state highlights the current route.
- Header displays student class, session, and term context.

**Section sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [StudentShell.jsx:171-187](file://src/components/StudentShell.jsx#L171-L187)

### Content Organization Principles for Teachers
- Use consistent subject names aligned with school subjects.
- Include week numbers to help students track progress.
- Provide clear objectives and concise content summaries.
- Attach relevant supplementary materials via file_url when needed.
- Mark lesson plans as approved to signal readiness for students.

[No sources needed since this section provides general guidance]