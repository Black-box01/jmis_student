# Assignments Tracking

<cite>
**Referenced Files in This Document**
- [StudentAssignments.jsx](file://src/pages_components/StudentAssignments.jsx)
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [page.jsx (assignments route)](file://app/(student)/assignments/page.jsx)
- [supabaseClient.js](file://src/supabaseClient.js)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [AdminPages.css](file://src/styles/AdminPages.css)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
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
This document explains the assignments tracking system for the student portal. It focuses on how the StudentAssignments page is built using a reusable factory pattern, how assignment data is fetched from Supabase, and how due dates and metadata are displayed in a card layout. It also covers error handling, loading and empty states, UI patterns for cards and badges, and performance considerations for large lists.

## Project Structure
The assignments feature is implemented as a Next.js client component routed under the student shell:
- Route entry renders a lightweight wrapper that imports the actual page component.
- The page component configures a factory to produce a read-only resource view scoped to the signed-in student’s class.
- The factory handles data fetching from Supabase, state management, and rendering in either table or card layouts.
- Shared styles provide consistent cards, badges, tables, loading spinners, and empty states.

```mermaid
graph TB
A["Route: app/(student)/assignments/page.jsx"] --> B["Component: src/pages_components/StudentAssignments.jsx"]
B --> C["Factory: src/pages_components/StudentResourceKit.jsx"]
C --> D["Supabase Client: src/supabaseClient.js"]
C --> E["Student Context: src/components/StudentShell.jsx"]
C --> F["Styles: src/styles/AdminPages.css"]
```

**Diagram sources**
- [page.jsx (assignments route):1-8](file://app/(student)/assignments/page.jsx#L1-L8)
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [AdminPages.css:1-952](file://src/styles/AdminPages.css#L1-L952)

**Section sources**
- [page.jsx (assignments route):1-8](file://app/(student)/assignments/page.jsx#L1-L8)
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [AdminPages.css:1-952](file://src/styles/AdminPages.css#L1-L952)

## Core Components
- StudentAssignments: Declares the resource configuration for assignments, including the Supabase table name, title, icon, layout mode, empty message, and card renderers for title, meta, body, and file link.
- StudentResourceKit factory: Provides a generic read-only page generator that:
  - Reads the current student context (class, term, session).
  - Fetches rows from the configured Supabase table filtered by class and ordered by creation time.
  - Renders loading, error, empty, table, or card views based on state and configuration.
  - Exposes shared formatters and utilities used across pages.

Key responsibilities:
- Data fetching: Uses Supabase to select all columns from the configured table, filter by class, order by created_at descending, and limit results.
- Rendering: Supports two layouts:
  - Cards: Displays title, computed meta (subject, type, due date), instructions, and optional file link.
  - Table: Renders columns defined by configuration.
- State and UX: Shows spinner while loading, error banner on query failure, and a configurable empty message when no records exist.

**Section sources**
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentResourceKit.jsx:31-158](file://src/pages_components/StudentResourceKit.jsx#L31-L158)

## Architecture Overview
The assignments page uses a declarative configuration approach. The route mounts the StudentAssignments component, which returns a factory-generated component. That component reads the student scope from context, fetches data from Supabase, and renders the appropriate view.

```mermaid
sequenceDiagram
participant U as "User"
participant R as "Route Page"
participant P as "StudentAssignments"
participant F as "StudentResourceKit"
participant S as "Supabase"
participant Ctx as "StudentContext"
U->>R : Navigate to /assignments
R->>P : Render <Page />
P->>F : makeStudentResourcePage(config)
F->>Ctx : Read student.class
F->>S : SELECT * FROM jmis_assignments WHERE class = ? ORDER BY created_at DESC LIMIT 400
S-->>F : Rows | Error
F->>F : Set loading -> data | error | empty
F-->>U : Render cards with title, meta, body, file link
```

**Diagram sources**
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentResourceKit.jsx:43-158](file://src/pages_components/StudentResourceKit.jsx#L43-L158)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentShell.jsx:29-31](file://src/components/StudentShell.jsx#L29-L31)

## Detailed Component Analysis

### StudentAssignments Configuration
- Table: Configured to read from the assignments table.
- Layout: Uses card layout to present each assignment as a card.
- Title: Derived from the record’s title field.
- Meta: Composed from subject, assignment_type (when not default), and formatted due_date.
- Body: Displays instructions text.
- File: Optional attachment URL rendered as a download/open link.

This configuration drives the factory to render a consistent card list with metadata and actions.

**Section sources**
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)

### StudentResourceKit Factory
Responsibilities:
- Context integration: Reads the signed-in student’s class and display info (term/session).
- Data fetching: Queries Supabase for the configured table, filters by class, orders by created_at descending, and limits to a safe number for client rendering.
- Personalization: Optional personal filter by normalized student name when enabled.
- Rendering modes:
  - Cards: Renders header with title and meta, body content, and optional file link.
  - Tables: Renders a responsive table with headers and cells based on column definitions.
- States:
  - Loading: Spinner overlay while fetching.
  - Error: Warning banner with error message.
  - Empty: Configurable empty message when no records match.

```mermaid
flowchart TD
Start(["Render Resource Page"]) --> CheckScope{"Has student.class?"}
CheckScope --> |No| EndEmpty["Show nothing until scope ready"]
CheckScope --> |Yes| Fetch["Fetch from Supabase<br/>filter by class<br/>order by created_at desc<br/>limit"]
Fetch --> Result{"Error?"}
Result --> |Yes| ShowErr["Show error banner"]
Result --> |No| HasData{"Any rows?"}
HasData --> |No| ShowEmpty["Show configured empty message"]
HasData --> |Yes| ChooseLayout{"layout === 'cards'?"}
ChooseLayout --> |Yes| RenderCards["Render cards with title/meta/body/file"]
ChooseLayout --> |No| RenderTable["Render responsive table"]
RenderCards --> End(["Done"])
RenderTable --> End
ShowEmpty --> End
ShowErr --> End
```

**Diagram sources**
- [StudentResourceKit.jsx:43-158](file://src/pages_components/StudentResourceKit.jsx#L43-L158)

**Section sources**
- [StudentResourceKit.jsx:43-158](file://src/pages_components/StudentResourceKit.jsx#L43-L158)

### Assignment Data Model and Fields
Based on usage in the assignments page and dashboard, the following fields are expected from the assignments table:
- id: Unique identifier for the row.
- title: Displayed as the card title.
- subject: Shown in the card meta line.
- assignment_type: Optional; shown in meta when it differs from the default value.
- due_date: Used to compute “Due …” text via a date formatter.
- instructions: Rendered as the card body content.
- attachment_url: Optional; if present, rendered as a file link.
- class: Filtered at query time to show only assignments for the student’s class.
- created_at: Used for ordering newest first.

Validation rules:
- No explicit client-side validation is implemented in the assignments page.
- The factory enforces a maximum row limit to avoid rendering excessive data.
- Date formatting is applied safely; missing values render as placeholders.

Note: These field names are inferred from code usage. Actual database schema may include additional fields not used here.

**Section sources**
- [StudentAssignments.jsx:13-22](file://src/pages_components/StudentAssignments.jsx#L13-L22)
- [StudentResourceKit.jsx:55-76](file://src/pages_components/StudentResourceKit.jsx#L55-L76)
- [StudentHome.jsx:42-48](file://src/pages_components/StudentHome.jsx#L42-L48)

### UI Patterns: Cards, Badges, and Responsive Tables
- Cards: Each assignment is a card with a header containing the title and meta line (subject, type, due date), followed by instructions and an optional file link.
- Badges: Shared badge classes provide visual cues for status-like indicators elsewhere in the app (e.g., info, warn, danger, ok). While the assignments page does not implement status badges directly, the same design tokens can be reused for future status displays.
- Responsive tables: When using table layout, the factory renders a horizontally scrollable table with styled headers and hover effects.

These patterns ensure consistency across academic resources and adapt to different screen sizes.

**Section sources**
- [StudentResourceKit.jsx:107-151](file://src/pages_components/StudentResourceKit.jsx#L107-L151)
- [AdminPages.css:192-249](file://src/styles/AdminPages.css#L192-L249)
- [AdminPages.css:373-427](file://src/styles/AdminPages.css#L373-L427)
- [AdminPages.css:429-464](file://src/styles/AdminPages.css#L429-L464)

### Integration with StudentResourceKit Factory Pattern
The StudentAssignments component delegates all logic to the factory:
- It supplies a minimal configuration object describing the data source and presentation.
- The factory encapsulates fetching, state, and rendering, enabling consistent behavior across other academic resources (notes, lesson plans, etc.).
- This separation makes it easy to add new resources by simply providing a configuration without duplicating data-fetching or UI logic.

**Section sources**
- [StudentAssignments.jsx:7-23](file://src/pages_components/StudentAssignments.jsx#L7-L23)
- [StudentResourceKit.jsx:31-42](file://src/pages_components/StudentResourceKit.jsx#L31-L42)

### Examples of Assignment Data Structures
Example structures derived from usage:
- Card title: string (title)
- Meta items: array of strings (subject, assignment_type when applicable, formatted due_date)
- Body: string (instructions)
- File link: string or null (attachment_url)
- Class filter: string (class)
- Ordering: created_at descending

These examples reflect how the factory consumes the data to render the UI.

**Section sources**
- [StudentAssignments.jsx:13-22](file://src/pages_components/StudentAssignments.jsx#L13-L22)
- [StudentResourceKit.jsx:107-128](file://src/pages_components/StudentResourceKit.jsx#L107-L128)

### Error Handling for Failed Queries
- If the Supabase query returns an error, the factory sets an error state and renders a warning banner with the error message.
- The component ensures cleanup by marking the effect inactive before updating state if the component unmounts during the fetch.

**Section sources**
- [StudentResourceKit.jsx:55-76](file://src/pages_components/StudentResourceKit.jsx#L55-L76)
- [StudentResourceKit.jsx:97-102](file://src/pages_components/StudentResourceKit.jsx#L97-L102)

### Loading States and Empty States
- Loading: A spinner is shown while data is being fetched.
- Empty: A configurable empty message is displayed when no assignments are found for the student’s class.

**Section sources**
- [StudentResourceKit.jsx:103-106](file://src/pages_components/StudentResourceKit.jsx#L103-L106)
- [StudentResourceKit.jsx:97-106](file://src/pages_components/StudentResourceKit.jsx#L97-L106)

## Dependency Analysis
The assignments feature depends on:
- StudentContext for the current student’s class and session/term metadata.
- Supabase client for querying the assignments table.
- Shared styles for consistent UI components.
- The route wrapper to mount the page within the student shell.

```mermaid
graph LR
SA["StudentAssignments.jsx"] --> SRK["StudentResourceKit.jsx"]
SRK --> SC["StudentShell.jsx (context)"]
SRK --> SUP["supabaseClient.js"]
SRK --> CSS["AdminPages.css"]
ROUTE["assignments/page.jsx"] --> SA
```

**Diagram sources**
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [AdminPages.css:1-952](file://src/styles/AdminPages.css#L1-L952)
- [page.jsx (assignments route):1-8](file://app/(student)/assignments/page.jsx#L1-L8)

**Section sources**
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [AdminPages.css:1-952](file://src/styles/AdminPages.css#L1-L952)
- [page.jsx (assignments route):1-8](file://app/(student)/assignments/page.jsx#L1-L8)

## Performance Considerations
- Row limit: The factory caps the result set to a fixed number to prevent rendering very large lists on the client.
- Sorting: Results are ordered by created_at descending to surface recent assignments first.
- Filtering: Server-side filtering by class reduces payload size; optional personal filtering is performed client-side after fetch.
- Rendering: Card layout renders one item per DOM node; consider virtualization if the dataset grows significantly beyond the current limit.
- Dashboard usage: The home page queries a subset of fields and limits results for quick previews.

Recommendations:
- Keep the limit conservative to balance freshness and performance.
- If sorting or filtering by due_date becomes necessary, consider server-side operations or pagination.
- Avoid re-fetching unnecessarily; the current effect depends on student identity and class changes.

**Section sources**
- [StudentResourceKit.jsx:55-76](file://src/pages_components/StudentResourceKit.jsx#L55-L76)
- [StudentHome.jsx:42-48](file://src/pages_components/StudentHome.jsx#L42-L48)

## Troubleshooting Guide
Common issues and resolutions:
- No assignments showing:
  - Verify the student’s class matches the assignments’ class field.
  - Confirm the Supabase table contains records for that class.
- Error banner appears:
  - Check network connectivity and Supabase credentials.
  - Inspect the error message provided by the factory.
- Loading indefinitely:
  - Ensure the student context has a valid class value.
  - Confirm the Supabase query is not blocked by policies.
- Empty state:
  - Expected when there are no assignments for the class; customize the message via configuration.

**Section sources**
- [StudentResourceKit.jsx:55-76](file://src/pages_components/StudentResourceKit.jsx#L55-L76)
- [StudentResourceKit.jsx:97-106](file://src/pages_components/StudentResourceKit.jsx#L97-L106)

## Conclusion
The assignments tracking system leverages a clean factory pattern to deliver a consistent, maintainable, and scalable read-only view for student assignments. By configuring a small set of properties, the system automatically handles data fetching, state management, and rendering across multiple academic resources. The card layout presents key information clearly, while shared styles ensure a cohesive user experience. For larger datasets, consider server-side sorting/filtering and pagination to maintain responsiveness.