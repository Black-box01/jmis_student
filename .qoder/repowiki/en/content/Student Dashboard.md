# Student Dashboard

<cite>
**Referenced Files in This Document**
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [layout.js](file://app/(student)/layout.js)
- [home/page.jsx](file://app/(student)/home/page.jsx)
- [assignments/page.jsx](file://app/(student)/assignments/page.jsx)
- [studentScope.js](file://src/utils/studentScope.js)
- [PortalShell.css](file://src/styles/PortalShell.css)
- [AdminPages.css](file://src/styles/AdminPages.css)
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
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
This document explains the student dashboard and navigation system, focusing on:
- The central landing page after authentication (StudentHome).
- The responsive sidebar navigation and route guards inside StudentShell.
- Dashboard layout structure, quick links, and personalized content based on the student context.
- Integration with StudentContext for accessing student data and relationships to other pages.
- Responsive design patterns, accessibility considerations, and performance optimizations for dashboard loading.
- Navigation state management and how sections are loaded and rendered.
- Customization options for adding new widgets or modifying navigation.

## Project Structure
The student portal is organized under a Next.js App Router group for authenticated routes. A shared layout wraps all student routes with a shell that enforces authentication, provides a sidebar, and exposes a React context with student data.

```mermaid
graph TB
A["app/(student)/layout.js"] --> B["src/components/StudentShell.jsx"]
B --> C["src/utils/studentScope.js"]
B --> D["src/styles/PortalShell.css"]
B --> E["src/styles/AdminPages.css"]
A --> F["app/(student)/home/page.jsx"]
F --> G["src/pages_components/StudentHome.jsx"]
A --> H["app/(student)/assignments/page.jsx"]
H --> I["src/pages_components/StudentAssignments.jsx"]
```

**Diagram sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [home/page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [assignments/page.jsx:1-8](file://app/(student)/assignments/page.jsx#L1-L8)

**Section sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [home/page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)
- [assignments/page.jsx:1-8](file://app/(student)/assignments/page.jsx#L1-L8)

## Core Components
- StudentShell: Provides authentication guard, session handling, sidebar navigation, topbar, and a React Context (StudentContext) exposing student data and actions like sign out and reload.
- StudentHome: Renders the dashboard landing page with greeting, attendance snapshot, upcoming assignments, announcements, and quick links.
- StudentResourceKit: Factory for building read-only resource pages scoped to the current student’s class and optionally filtered by name.

Key responsibilities:
- Authentication and session validation via studentScope utilities.
- Centralized navigation configuration and active route detection.
- Personalized content using the student’s class and term/session metadata.
- Shared UI primitives and styles across pages.

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

## Architecture Overview
The student portal uses a layered architecture:
- Routing layer: Next.js App Router groups under (student) enforce a shared layout.
- Shell layer: StudentShell performs auth checks, manages session state, renders sidebar/topbar, and provides StudentContext.
- Page layer: Individual pages (e.g., home, assignments) consume StudentContext and fetch data from Supabase.
- Utilities: studentScope handles session storage, token validation, and scope resolution.

```mermaid
sequenceDiagram
participant User as "User"
participant Next as "Next.js Router"
participant Layout as "StudentGroupLayout"
participant Shell as "StudentShell"
participant Scope as "studentScope"
participant DB as "Supabase"
participant Page as "StudentHome"
User->>Next : Navigate to /home
Next->>Layout : Render group layout
Layout->>Shell : Wrap children with StudentShell
Shell->>Scope : getStoredSession()
alt No session
Shell-->>User : Redirect to /login
else Session exists
Shell->>Scope : fetchStudentScope()
Scope->>DB : Validate token and load settings
DB-->>Scope : { student, settings }
Scope-->>Shell : scope object
Shell->>Page : Render with StudentContext.Provider
Page->>DB : Fetch announcements, assignments, attendance
DB-->>Page : Data arrays
Page-->>User : Dashboard UI
end
```

**Diagram sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:48-136](file://src/components/StudentShell.jsx#L48-L136)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)
- [StudentHome.jsx:33-57](file://src/pages_components/StudentHome.jsx#L33-L57)

## Detailed Component Analysis

### StudentShell: Auth Guard, Sidebar, and Context Provider
Responsibilities:
- Validates stored session and re-validates against the database.
- Handles blocked/suspended students and redirects to login when needed.
- Exposes StudentContext with student data, signOut, and reload functions.
- Renders a responsive sidebar with configurable menu items and active state detection.
- Displays a topbar with student name, class, session, and term.

Navigation and route guards:
- Uses Next.js router to redirect to /login if no session or invalid session.
- Subscribes to cross-tab session changes to keep UI consistent.
- Active link highlighting based on pathname matching.

Sidebar behavior:
- Collapsible sidebar toggled by a button; collapses automatically on small screens via CSS.
- Menu items defined in a centralized array for easy customization.

Error handling:
- Shows boot/loading states during checking and signed-out flows.
- Displays error state with retry option on scope fetch failure.
- Toast notifications for session invalidation and errors.

```mermaid
flowchart TD
Start(["Mount StudentShell"]) --> CheckSession["Check stored session"]
CheckSession --> |No session| RedirectLogin["Redirect to /login"]
CheckSession --> |Has session| FetchScope["fetchStudentScope()"]
FetchScope --> Valid{"Valid student?"}
Valid --> |No| ClearSession["clearStudentSession()"] --> ShowToast["toast.error(...)"] --> RedirectLogin
Valid --> |Yes| Status{"portal_status blocked/suspended?"}
Status --> |Yes| Disabled["Set phase disabled<br/>Show locked screen"]
Status --> |No| Ready["Set phase ready<br/>Render shell + context"]
RedirectLogin --> End(["End"])
Disabled --> End
Ready --> End
```

**Diagram sources**
- [StudentShell.jsx:48-136](file://src/components/StudentShell.jsx#L48-L136)
- [studentScope.js:81-110](file://src/utils/studentScope.js#L81-L110)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### StudentHome: Dashboard Landing Page
Features:
- Personalized greeting with student photo fallback.
- Attendance snapshot: today’s check-in status and total days present.
- Upcoming assignments count and list filtered by due date.
- Latest announcements scoped to the student’s class plus public/all-student audience.
- Quick links to key sections: results, assignments, notes, attendance, profile.

Data fetching:
- Concurrent queries for announcements, assignments, and attendance using Promise.all.
- Filters announcements by audience rules and sorts by pinned then created_at.
- Computes today’s attendance row and counts days present.

Personalization:
- Uses student.class to scope announcements and assignments.
- Displays session and term from scope for contextual clarity.

Quick links:
- Direct navigation to frequently used pages via styled buttons.

```mermaid
sequenceDiagram
participant Home as "StudentHome"
participant DB as "Supabase"
Home->>DB : Select announcements (or filter)
Home->>DB : Select assignments (eq class)
Home->>DB : Select attendance (eq class)
DB-->>Home : Announcements, Assignments, Attendance
Home->>Home : Filter upcoming assignments by due_date
Home->>Home : Compute today's attendance and days present
Home-->>User : Render dashboard cards, lists, quick links
```

**Diagram sources**
- [StudentHome.jsx:33-57](file://src/pages_components/StudentHome.jsx#L33-L57)
- [StudentHome.jsx:85-128](file://src/pages_components/StudentHome.jsx#L85-L128)

**Section sources**
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

### StudentResourceKit: Reusable Resource Pages
Purpose:
- Factory function to generate read-only pages for any table scoped to the student’s class.
- Supports personal filtering by normalized student name.
- Provides both table and card layouts with headers, empty states, and loading indicators.

Usage pattern:
- Configure table name, columns, icons, and optional card rendering.
- Automatically fetches rows ordered by created_at with a limit.

**Section sources**
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

### Route Wrappers and Group Layout
- app/(student)/layout.js wraps all student routes with StudentShell, ensuring consistent chrome and auth guard.
- Each page file (e.g., home/page.jsx, assignments/page.jsx) imports its corresponding component and renders it within the shell.

**Section sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [home/page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)
- [assignments/page.jsx:1-8](file://app/(student)/assignments/page.jsx#L1-L8)

## Dependency Analysis
High-level dependencies:
- StudentShell depends on studentScope for session and scope resolution.
- StudentHome depends on StudentContext and Supabase client for data.
- Styles are shared via AdminPages.css and PortalShell.css for consistent UI.
- ResourceKit abstracts common data-fetching and rendering logic for student pages.

```mermaid
graph LR
Shell["StudentShell.jsx"] --> Scope["studentScope.js"]
Shell --> Styles1["PortalShell.css"]
Shell --> Styles2["AdminPages.css"]
Home["StudentHome.jsx"] --> Shell
Home --> DB["Supabase Client"]
ResourceKit["StudentResourceKit.jsx"] --> Shell
ResourceKit --> DB
```

**Diagram sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

## Performance Considerations
- Concurrent data fetching: The dashboard uses Promise.all to fetch announcements, assignments, and attendance simultaneously, reducing total load time.
- Minimal re-renders: State updates are scoped to specific datasets (announcements, assignments, attendance), limiting unnecessary re-renders.
- Efficient filtering: Assignments are filtered client-side by due date after fetching a limited set, avoiding extra network calls.
- Lightweight session handling: LocalStorage-based session with event-driven cross-tab synchronization avoids heavy auth overhead.
- Styling efficiency: Shared CSS classes reduce duplication and leverage browser caching.

Recommendations:
- Consider pagination or virtualization for large datasets beyond the current limits.
- Cache repeated queries where appropriate (e.g., announcements) to reduce redundant requests.
- Defer non-critical assets or analytics to improve initial paint.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid or expired session:
  - Symptom: Redirect to login or “Your session is no longer valid” toast.
  - Cause: Stored session does not match a student record or token changed.
  - Resolution: Sign in again; ensure correct name and result token.
- Blocked or suspended access:
  - Symptom: Locked screen with portal disabled message.
  - Cause: Student portal_status is blocked or suspended.
  - Resolution: Contact school office; use sign out to return to login.
- Network or database errors:
  - Symptom: Error state with retry button or toast messages.
  - Cause: Failed scope fetch or data queries.
  - Resolution: Retry operation; verify connectivity and permissions.
- Missing announcements or assignments:
  - Symptom: Empty lists on dashboard.
  - Cause: No records for the student’s class or audience filters exclude content.
  - Resolution: Verify data entries and audience settings.

**Section sources**
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [StudentHome.jsx:33-57](file://src/pages_components/StudentHome.jsx#L33-L57)

## Conclusion
The student dashboard integrates a robust authentication shell, responsive navigation, and a personalized landing page. StudentShell centralizes session management and context provision, while StudentHome delivers a concise overview of attendance, assignments, and announcements. The modular design enables easy customization of navigation and addition of new widgets through shared patterns and utilities.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Adding a New Dashboard Widget
Steps:
- Create or reuse a component that consumes StudentContext for student data.
- Fetch necessary data using Supabase, scoped to student.class and optionally personal filters.
- Integrate into StudentHome or a dedicated page wrapped by the student layout.
- Use existing UI primitives (cards, badges, tables) from AdminPages.css for consistency.

**Section sources**
- [StudentHome.jsx:85-128](file://src/pages_components/StudentHome.jsx#L85-L128)
- [StudentResourceKit.jsx:43-154](file://src/pages_components/StudentResourceKit.jsx#L43-L154)

### Modifying Navigation Structure
To add or reorder menu items:
- Edit the NAV array in StudentShell to include new href, label, and icon.
- Ensure corresponding routes exist under app/(student)/... and import their components.
- Active state detection will automatically highlight the current route.

**Section sources**
- [StudentShell.jsx:33-46](file://src/components/StudentShell.jsx#L33-L46)
- [StudentShell.jsx:152-161](file://src/components/StudentShell.jsx#L152-L161)

### Responsive Design Patterns
- Sidebar collapses to icon-only mode on small screens via CSS media queries.
- Topbar remains sticky for easy access to student info and external links.
- Cards and lists adapt to grid layouts for readability on mobile devices.

**Section sources**
- [PortalShell.css:115-233](file://src/styles/PortalShell.css#L115-L233)

### Accessibility Considerations
- Use semantic HTML elements (nav, main, header) for better screen reader support.
- Provide descriptive labels and titles for interactive elements (e.g., sidebar toggle).
- Ensure sufficient color contrast and focus states for keyboard navigation.
- Avoid relying solely on color to convey status; combine with text or icons.

[No sources needed since this section provides general guidance]