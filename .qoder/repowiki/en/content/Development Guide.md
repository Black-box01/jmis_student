# Development Guide

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [eslint.config.mjs](file://eslint.config.mjs)
- [next.config.mjs](file://next.config.mjs)
- [jsconfig.json](file://jsconfig.json)
- [README.md](file://README.md)
- [app/layout.jsx](file://app/layout.jsx)
- [app/(student)/layout.js](file://app/(student)/layout.js)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [src/components/StudentShell.jsx](file://src/components/StudentShell.jsx)
- [src/utils/studentScope.js](file://src/utils/studentScope.js)
- [src/components/StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [app/login/page.jsx](file://app/login/page.jsx)
- [app/(student)/home/page.jsx](file://app/(student)/home/page.jsx)
- [src/pages_components/StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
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
10. Appendices

## Introduction
This guide explains how to develop and contribute to the JMI School Student Portal. It covers local setup, coding standards enforced by ESLint, JavaScript project configuration, code organization conventions, testing strategies, debugging techniques, development tools, feature addition guidelines, Git workflow, performance optimization, and contribution responsibilities. The portal is a Next.js application with client-side components, Supabase integration for data access, and a student shell that manages authentication state and navigation.

## Project Structure
The repository follows a Next.js App Router layout:
- app/: Route groups and pages
  - (student)/: Authenticated student routes grouped under a shared layout that renders the StudentShell
  - login/: Public login page
- src/: Shared logic and UI
  - components/: Reusable React components (e.g., StudentShell, StudentLogin)
  - pages_components/: Page-level components used by route wrappers
  - utils/: Utilities for auth, scope, chat, photos, subjects
  - styles/: Global and component-specific CSS
  - supabaseClient.js: Centralized Supabase client initialization
- Configuration files at the root define scripts, dependencies, linting, and environment variables

```mermaid
graph TB
A["Next.js App Router<br/>app/"] --> B["Root Layout<br/>app/layout.jsx"]
A --> C["Student Group Layout<br/>app/(student)/layout.js"]
C --> D["StudentShell<br/>src/components/StudentShell.jsx"]
A --> E["Login Page<br/>app/login/page.jsx"]
E --> F["StudentLogin<br/>src/components/StudentLogin.jsx"]
D --> G["Student Scope & Session<br/>src/utils/studentScope.js"]
D --> H["Supabase Client<br/>src/supabaseClient.js"]
A --> I["Route Wrappers<br/>app/(student)/home/page.jsx"]
I --> J["Page Component<br/>src/pages_components/StudentHome.jsx"]
```

**Diagram sources**
- [app/layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/(student)/home/page.jsx:1-8](file://app/(student)/home/page.jsx#L1-L8)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

**Section sources**
- [package.json:1-31](file://package.json#L1-L31)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)
- [jsconfig.json:1-8](file://jsconfig.json#L1-L8)
- [README.md:1-2](file://README.md#L1-L2)

## Core Components
- Root layout sets global metadata and imports global styles
- Student group layout wraps authenticated routes with the StudentShell
- StudentShell provides:
  - Authentication guard and session validation
  - Navigation sidebar and topbar
  - StudentContext with current student scope and actions (signOut, reload)
- StudentLogin handles sign-in using full name and result token
- StudentHome displays dashboard metrics and quick links
- Supabase client centralizes environment-based configuration

Key responsibilities:
- Routing and layout composition live in app/
- Business logic and reusable UI live in src/
- Environment variables are configured via next.config.mjs and consumed through process.env

**Section sources**
- [app/layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)

## Architecture Overview
The portal uses a layered architecture:
- Presentation layer: Next.js pages and React components
- Shell layer: StudentShell orchestrates auth, context, and navigation
- Data layer: Supabase client queries tables for announcements, assignments, attendance, and student records
- Utilities: studentScope manages session storage and validation; authUtils provides role helpers

```mermaid
sequenceDiagram
participant U as "User"
participant R as "Next.js Router"
participant L as "StudentGroupLayout"
participant S as "StudentShell"
participant SS as "studentScope"
participant SB as "Supabase Client"
participant P as "Page Component"
U->>R : Navigate to /home
R->>L : Render group layout
L->>S : Wrap children with StudentShell
S->>SS : getStoredSession()
alt No session
S-->>R : Redirect to /login
else Session exists
S->>SS : fetchStudentScope()
SS->>SB : Query jmis_student + settings
SB-->>SS : Student row + settings
SS-->>S : { student, settings }
S->>P : Render page with StudentContext
P->>SB : Fetch dashboard data (announcements, assignments, attendance)
SB-->>P : Dashboard data
P-->>U : Render dashboard
end
```

**Diagram sources**
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

## Detailed Component Analysis

### StudentShell
Responsibilities:
- Validates stored session and re-validates against database
- Handles disabled/blocked states and error states
- Provides StudentContext with student scope, signOut, and reload
- Renders sidebar navigation and topbar with user info

Flow highlights:
- On mount, checks localStorage session; if missing, redirects to login
- Calls fetchStudentScope to validate token and load settings
- Subscribes to session changes across tabs and updates UI accordingly
- Exposes signOut to clear session and redirect

```mermaid
flowchart TD
Start(["Mount StudentShell"]) --> CheckSession["Check stored session"]
CheckSession --> |Missing| RedirectLogin["Redirect to /login"]
CheckSession --> |Present| FetchScope["fetchStudentScope()"]
FetchScope --> Valid{"Valid student?"}
Valid --> |No| ClearSession["Clear session"] --> RedirectLogin
Valid --> |Yes| Status{"Portal status blocked/suspended?"}
Status --> |Yes| ShowDisabled["Show disabled state"]
Status --> |No| Ready["Set phase ready"]
Ready --> Render["Render shell with context"]
```

**Diagram sources**
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### StudentLogin
Responsibilities:
- Collects full name and access token
- Authenticates via authenticateStudent
- Starts session on success and navigates to /home
- Displays errors via toast notifications

```mermaid
sequenceDiagram
participant U as "User"
participant V as "StudentLogin"
participant SS as "studentScope"
participant SB as "Supabase Client"
U->>V : Submit name + token
V->>SS : authenticateStudent(name, token)
SS->>SB : Query jmis_student by token and name
SB-->>SS : Student row or null
SS-->>V : Student or null
alt Success
V->>SS : startStudentSession(student)
V-->>U : Navigate to /home
else Failure
V-->>U : Show error toast
end
```

**Diagram sources**
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

### StudentHome (Dashboard)
Responsibilities:
- Loads announcements, upcoming assignments, and attendance snapshot for the student’s class
- Displays quick links and summary cards
- Uses StudentContext for student identity and session/term info

Data flow:
- Reads student from StudentContext
- Queries Supabase for announcements filtered by audience and class
- Queries assignments due soon for the class
- Computes attendance stats and today’s check-in status

```mermaid
flowchart TD
Enter(["Render StudentHome"]) --> ReadCtx["Read student from context"]
ReadCtx --> QueryAll["Parallel queries:<br/>announcements, assignments, attendance"]
QueryAll --> Process["Filter and compute stats"]
Process --> Render["Render dashboard UI"]
```

**Diagram sources**
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

### Supabase Client and Environment
- Centralized client creation using environment variables
- Environment variables exposed to the browser via next.config.mjs
- Ensures consistent configuration across components

**Section sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)

## Dependency Analysis
- Next.js App Router drives routing and layout composition
- StudentShell depends on studentScope utilities and Supabase client
- Pages depend on StudentContext for shared state
- ESLint config extends Next.js recommended rules and TypeScript support
- Scripts provide dev, build, start, and lint commands

```mermaid
graph LR
Pkg["package.json"] --> Nxt["Next.js Runtime"]
Nxt --> App["App Router<br/>app/"]
App --> Shell["StudentShell"]
Shell --> Scope["studentScope"]
Shell --> SB["Supabase Client"]
App --> Pages["Page Components"]
Pkg --> ESLint["ESLint Config"]
```

**Diagram sources**
- [package.json:1-31](file://package.json#L1-L31)
- [eslint.config.mjs:1-19](file://eslint.config.mjs#L1-L19)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [package.json:1-31](file://package.json#L1-L31)
- [eslint.config.mjs:1-19](file://eslint.config.mjs#L1-L19)

## Performance Considerations
- Use parallel queries where possible (as seen in dashboard data fetching)
- Keep client-side state minimal; rely on context only when necessary
- Avoid unnecessary re-renders by memoizing derived values and stabilizing callbacks
- Prefer server-side rendering for static content where feasible
- Profile client interactions using browser DevTools and React Profiler
- Monitor network requests and optimize payload sizes

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid or expired session:
  - StudentShell detects invalid sessions and clears them, then redirects to login
  - Ensure environment variables are correctly set for Supabase
- Network errors during data fetches:
  - Toast messages inform users; retry mechanisms available in shell
- Login failures:
  - Validate full name matches registered name exactly; verify token correctness
  - Check console logs for detailed error messages

Debugging tips:
- Use browser DevTools to inspect localStorage for session keys
- Add temporary logging around fetch calls to trace data flow
- Verify environment variables in next.config.mjs and runtime availability

**Section sources**
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Conclusion
This guide outlined the development workflow, code organization, and key components of the JMI School Student Portal. By following the established patterns for routing, authentication, and data fetching, contributors can confidently add features and maintain quality. Adhering to ESLint rules, using the provided scripts, and leveraging debugging tools will streamline development and ensure consistency across the codebase.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Local Setup and Scripts
- Install dependencies and run development server using scripts defined in package.json
- Build and start production builds using provided commands
- Lint code using the configured ESLint setup

Environment variables:
- Configure Supabase URL and anon key, admin URL, and website URL in next.config.mjs
- Ensure these variables are available at runtime for both development and production

**Section sources**
- [package.json:1-31](file://package.json#L1-L31)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)

### Coding Standards and ESLint
- ESLint extends Next.js core web vitals and TypeScript configurations
- Ignores generated directories like .next, out, and build artifacts
- Enforces consistent code style and best practices across the project

**Section sources**
- [eslint.config.mjs:1-19](file://eslint.config.mjs#L1-L19)

### Code Organization Conventions
- Routes use Next.js App Router with logical grouping under app/
- Shared UI and logic reside in src/
- Page components are separated into pages_components for clarity
- Utilities encapsulate cross-cutting concerns such as auth and scope management
- Styles are organized per domain or component needs

**Section sources**
- [app/layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/pages_components/StudentHome.jsx:1-178](file://src/pages_components/StudentHome.jsx#L1-L178)

### Adding New Features
- Create a new route wrapper under app/(student)/ with a corresponding page component in src/pages_components/
- If the feature requires authentication, it will automatically be protected by StudentShell
- Use StudentContext to access student scope and perform actions like signOut or reload
- Follow existing patterns for data fetching and error handling

**Section sources**
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

### Testing Strategies
- Unit tests: Test utility functions (e.g., studentScope, authUtils) in isolation
- Integration tests: Validate flows involving Supabase queries and context usage
- End-to-end tests: Simulate user journeys like login and dashboard loading
- Mock external dependencies (Supabase) to ensure deterministic tests

[No sources needed since this section provides general guidance]

### Debugging Techniques
- Use browser DevTools to inspect network requests and local storage
- Add console logs around critical paths (authentication, data fetching)
- Leverage React DevTools to analyze component render cycles and context updates

[No sources needed since this section provides general guidance]

### Git Workflow and Pull Requests
- Create feature branches from main for each change
- Commit small, focused changes with descriptive messages
- Open pull requests with clear descriptions and linked issues
- Request reviews from maintainers before merging
- Ensure all lint checks pass before requesting review

[No sources needed since this section provides general guidance]

### Code Review Standards
- Verify adherence to ESLint rules and project conventions
- Assess readability, maintainability, and test coverage
- Confirm security considerations (e.g., proper validation and error handling)
- Provide constructive feedback and suggestions for improvements

[No sources needed since this section provides general guidance]

### Maintainer Responsibilities
- Define and enforce coding standards and workflows
- Review and merge pull requests promptly
- Maintain documentation and update guides as needed
- Monitor performance and address technical debt proactively

[No sources needed since this section provides general guidance]