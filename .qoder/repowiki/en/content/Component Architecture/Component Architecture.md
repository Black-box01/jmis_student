# Component Architecture

<cite>
**Referenced Files in This Document**
- [StudentResourceKit.jsx](file://src/pages_components/StudentResourceKit.jsx)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [layout.js](file://app/(student)/layout.js)
- [layout.jsx](file://app/layout.jsx)
- [AdminPages.css](file://src/styles/AdminPages.css)
- [PortalShell.css](file://src/styles/PortalShell.css)
- [studentScope.js](file://src/utils/studentScope.js)
- [StudentAssignments.jsx](file://src/pages_components/StudentAssignments.jsx)
- [StudentAnnouncements.jsx](file://src/pages_components/StudentAnnouncements.jsx)
- [StudentAttendance.jsx](file://src/pages_components/StudentAttendance.jsx)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [StudentResultCheck.jsx](file://src/pages_components/StudentResultCheck.jsx)
- [package.json](file://package.json)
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
This document explains the component architecture patterns used across the student portal, focusing on:
- The StudentResourceKit factory pattern that standardizes resource pages with consistent table/card layouts, loading states, and error handling.
- Component composition patterns, including when to use prop drilling versus Context API.
- Separation between presentational and container components.
- Reusable UI library built on Bootstrap with custom CSS modules and theme customization.
- Lifecycle management, performance optimization techniques, and testing strategies for React components.

## Project Structure
The application is a Next.js app with:
- App Router layout wrappers that inject authentication and navigation chrome.
- A shared shell component providing context, sidebar navigation, and session lifecycle.
- Feature pages under app/(student) that render page-level components from src/pages_components.
- Shared styles in src/styles combining Bootstrap utilities with a design system.
- Utilities for session and scope management.

```mermaid
graph TB
RootLayout["Root Layout<br/>app/layout.jsx"]
StudentGroupLayout["Student Group Layout<br/>app/(student)/layout.js"]
Shell["StudentShell<br/>src/components/StudentShell.jsx"]
Pages["Feature Pages<br/>src/pages_components/*"]
Styles["Styles<br/>AdminPages.css + PortalShell.css"]
Scope["Session & Scope<br/>src/utils/studentScope.js"]
RootLayout --> StudentGroupLayout
StudentGroupLayout --> Shell
Shell --> Pages
Shell --> Styles
Pages --> Styles
Shell --> Scope
```

**Diagram sources**
- [layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)

## Core Components
- StudentShell: Provides authenticated shell, sidebar navigation, toast notifications, and a global StudentContext carrying student data, session/term info, sign-out, and reload actions. It guards routes by validating stored sessions and redirects to login or shows disabled/error states.
- StudentLogin: Handles name + token authentication, persists a lightweight client session, and navigates to the dashboard.
- StudentResourceKit: Factory function that produces read-only resource pages with standardized headers, loading/empty/error states, and two layouts (table and cards). It scopes data to the signed-in learner’s class and optionally personalizes by normalized student name.

Key responsibilities:
- Authentication and session lifecycle are centralized in StudentShell and studentScope utilities.
- Resource pages are declarative configurations passed into makeStudentResourcePage, minimizing duplicated logic across features like Assignments, Notes, etc.
- Styling is unified via AdminPages.css and PortalShell.css, layered over Bootstrap.

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Architecture Overview
The portal uses a layered architecture:
- Root layout imports global styles and defines metadata.
- Student group layout wraps all authenticated routes with StudentShell.
- StudentShell manages session validation, provides context, and renders sidebar and topbar.
- Feature pages consume context and either use the StudentResourceKit factory or implement custom logic (e.g., ResultCheck).
- Data access uses Supabase clients; some pages fetch announcements, assignments, attendance, and results.

```mermaid
sequenceDiagram
participant User as "User"
participant Next as "Next Router"
participant Layout as "StudentGroupLayout"
participant Shell as "StudentShell"
participant Scope as "studentScope"
participant Page as "Feature Page"
User->>Next : Navigate to /home
Next->>Layout : Render group layout
Layout->>Shell : Wrap children
Shell->>Scope : Validate session and fetch scope
Scope-->>Shell : { student, settings, term, session }
Shell-->>Page : Provide StudentContext
Page->>Page : Render content (table/cards or custom UI)
```

**Diagram sources**
- [layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Detailed Component Analysis

### StudentResourceKit Factory Pattern
Purpose:
- Standardize read-only academic feature pages with consistent header, count pill, empty state, loading spinner, and error banner.
- Support two layouts:
  - Table: Declarative columns with label and optional render function per row.
  - Cards: Declarative card title, meta, body, and optional file link.
- Scope data to the current student’s class and optionally filter by normalized student name for personal records.

Data flow:
- Reads StudentContext to obtain student.class and student.name.
- Queries Supabase table with filters and ordering.
- Normalizes names before comparison to handle minor spelling drift.
- Renders appropriate state: error, loading, empty, or configured layout.

```mermaid
flowchart TD
Start(["Render Resource Page"]) --> GetCtx["Read StudentContext"]
GetCtx --> HasClass{"Has student.class?"}
HasClass -- No --> EndNoData["Wait until class available"]
HasClass -- Yes --> Fetch["Query Supabase<br/>filter by class + order"]
Fetch --> Personal{"Personal filter?"}
Personal -- Yes --> Normalize["Normalize names and filter"]
Personal -- No --> SetRows["Set rows"]
Normalize --> SetRows
SetRows --> State{"State"}
State --> |Error| ShowErr["Show error banner"]
State --> |Loading| ShowLoad["Show spinner"]
State --> |Empty| ShowEmpty["Show empty message"]
State --> |Cards| RenderCards["Render cards layout"]
State --> |Table| RenderTable["Render table layout"]
ShowErr --> End(["Done"])
ShowLoad --> End
ShowEmpty --> End
RenderCards --> End
RenderTable --> End
```

**Diagram sources**
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)

Usage examples:
- Assignments: Card layout with title, subject/type/due date meta, instructions body, and attachment URL.
- Notes: Card layout with title, subject/term/author meta, content body, and file URL.

**Section sources**
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [StudentAssignments.jsx:1-24](file://src/pages_components/StudentAssignments.jsx#L1-L24)
- [StudentNotes.jsx:1-20](file://src/pages_components/StudentNotes.jsx#L1-L20)

### StudentShell and Context Usage
Responsibilities:
- Validates stored session and resolves full scope (student + settings + term/session).
- Subscribes to cross-tab session changes and handles logout flows.
- Exposes StudentContext with student, settings, signOut, and reload.
- Renders sidebar navigation, topbar, and main content area.

Context vs Prop Drilling:
- Global user/session state is provided via Context to avoid deep prop drilling across nested route trees.
- Page-level components consume context directly rather than receiving props from parent layouts.

```mermaid
classDiagram
class StudentShell {
+state phase
+scope
+resolve()
+signOut()
+render()
}
class StudentContext {
+student
+settings
+session
+term
+signOut()
+reload()
}
StudentShell --> StudentContext : "provides"
```

**Diagram sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

**Section sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### StudentLogin Flow
Authentication approach:
- Students authenticate using their registered full name and an access token issued by the school.
- On success, a lightweight client session is persisted and the user is redirected to the dashboard.
- Errors are surfaced via toast notifications.

```mermaid
sequenceDiagram
participant User as "User"
participant Login as "StudentLogin"
participant Scope as "authenticateStudent"
participant Store as "startStudentSession"
participant Router as "Next Router"
User->>Login : Submit name + token
Login->>Scope : Authenticate(name, token)
Scope-->>Login : Student or null
alt Valid
Login->>Store : Persist session
Login->>Router : Redirect to /home
else Invalid
Login-->>User : Show error toast
end
```

**Diagram sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)

**Section sources**
- [StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### Custom Pages and Patterns
- Announcements: Uses StudentContext and Supabase to fetch audience-scoped announcements with pinned ordering. Implements consistent header, error/loading/empty states.
- Attendance: Displays gate sign-in/sign-out history scoped to the student’s class and personal name normalization. Shows “currently in school” status and badges.
- Home Dashboard: Aggregates announcements, upcoming assignments, and attendance snapshot; provides quick links and stats.
- Result Check: Token-gated result viewer with additional gates (resultLock and checkResult date), fallback to archived results, and passes data to a printable card view.

```mermaid
graph LR
Home["StudentHome"] --> Ann["Announcements"]
Home --> Asg["Assignments"]
Home --> Att["Attendance"]
Results["StudentResultCheck"] --> Card["ResultCard"]
```

**Diagram sources**
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [StudentAnnouncements.jsx:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [StudentResultCheck.jsx:1-204](file://src/pages_components/StudentResultCheck.jsx#L1-L204)

**Section sources**
- [StudentAnnouncements.jsx:1-74](file://src/pages_components/StudentAnnouncements.jsx#L1-L74)
- [StudentAttendance.jsx:1-103](file://src/pages_components/StudentAttendance.jsx#L1-L103)
- [StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [StudentResultCheck.jsx:1-204](file://src/pages_components/StudentResultCheck.jsx#L1-L204)

## Dependency Analysis
High-level dependencies:
- StudentShell depends on studentScope utilities for session validation and cross-tab events.
- Feature pages depend on StudentContext for user/session data and on Supabase for data fetching.
- StudentResourceKit depends on StudentContext and Supabase, plus shared styles.
- Styles are globally applied at root and within the student shell.

```mermaid
graph TB
Shell["StudentShell"] --> Scope["studentScope"]
ResourceKit["StudentResourceKit"] --> Shell
ResourceKit --> Supa["Supabase Client"]
Pages["Feature Pages"] --> Shell
Pages --> Supa
Styles["AdminPages.css + PortalShell.css"] --> Shell
Styles --> Pages
```

**Diagram sources**
- [StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [StudentResourceKit.jsx:1-158](file://src/pages_components/StudentResourceKit.jsx#L1-L158)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)
- [PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)

**Section sources**
- [package.json:1-31](file://package.json#L1-L31)

## Performance Considerations
- Minimize re-renders:
  - Use memoization for expensive computations if needed (e.g., derived lists).
  - Keep effect dependencies precise; StudentResourceKit and other pages already guard async updates with active flags to prevent stale state.
- Efficient data fetching:
  - Limit query sizes (e.g., limits in announcements/attendance).
  - Use parallel queries where possible (as seen in the home dashboard).
- UI responsiveness:
  - Loading spinners and empty states improve perceived performance.
  - Avoid heavy synchronous operations in render paths.
- Styling performance:
  - Rely on Bootstrap utility classes for layout and spacing to reduce custom CSS overhead.
  - Use CSS variables for theming to minimize runtime style changes.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Session invalidation:
  - If stored session no longer matches a student record, the shell clears session and redirects to login with a toast notification.
- Network errors:
  - Pages catch Supabase errors and display user-friendly messages; retry options are available via shell’s reload action.
- Disabled/suspended access:
  - When a student’s portal_status indicates blocked or suspended, the shell shows a locked screen with sign-out option.
- Result checking locks:
  - If result checking is locked or not yet open based on settings, the ResultCheck page displays appropriate notices.

**Section sources**
- [StudentShell.jsx:55-84](file://src/components/StudentShell.jsx#L55-L84)
- [StudentShell.jsx:105-134](file://src/components/StudentShell.jsx#L105-L134)
- [StudentResultCheck.jsx:48-50](file://src/pages_components/StudentResultCheck.jsx#L48-L50)
- [StudentResultCheck.jsx:131-146](file://src/pages_components/StudentResultCheck.jsx#L131-L146)

## Conclusion
The student portal employs a clear separation of concerns:
- StudentResourceKit standardizes read-only resource pages with consistent UX and minimal configuration.
- StudentShell centralizes authentication, session management, and global context, enabling feature pages to focus on domain logic.
- Styling leverages Bootstrap utilities combined with a cohesive design system for responsive, themed interfaces.
- Lifecycle management and error handling are consistently implemented across pages, improving reliability and user experience.

[No sources needed since this section summarizes without analyzing specific files]