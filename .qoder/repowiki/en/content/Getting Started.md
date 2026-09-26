# Getting Started

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [next.config.mjs](file://next.config.mjs)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [app/login/page.jsx](file://app/login/page.jsx)
- [app/(student)/layout.js](file://app/(student)/layout.js)
- [src/components/StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [src/components/StudentShell.jsx](file://src/components/StudentShell.jsx)
- [src/utils/authUtils.js](file://src/utils/authUtils.js)
- [src/api/emailNotificationService.js](file://src/api/emailNotificationService.js)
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
This guide helps you set up and run the JMI School Student Portal locally, configure Supabase integration, and understand the development workflow. It is suitable for both new and experienced developers.

## Project Structure
The project is a Next.js application with:
- App Router pages under app/
- Shared components and utilities under src/
- Environment configuration via next.config.mjs
- Supabase client initialization in src/supabaseClient.js

```mermaid
graph TB
A["Next.js App<br/>app/"] --> B["Student Shell Layout<br/>app/(student)/layout.js"]
A --> C["Login Page<br/>app/login/page.jsx"]
D["Supabase Client<br/>src/supabaseClient.js"] --> E["Auth & Data Access<br/>src/utils/authUtils.js"]
F["Email Notifications<br/>src/api/emailNotificationService.js"] --> G["External Email API<br/>/api/send-email"]
H["Environment Config<br/>next.config.mjs"] --> A
```

**Diagram sources**
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

**Section sources**
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
- Student login flow: The login page renders a student sign-in form that authenticates using full name and an access token, then navigates to the portal home.
- Student shell: A layout component that enforces authentication, manages session state, and provides navigation across student features.
- Supabase client: Initializes the Supabase client using environment variables.
- Auth utilities: Helper functions for role checks and fetching auth roles from database tables.
- Email notifications: Service that reads recipients from settings and sends emails via a backend endpoint.

Key responsibilities:
- Authentication and session management are handled by the login and shell components.
- Database connectivity is centralized through the Supabase client.
- Role-based logic is encapsulated in auth utilities.
- External email delivery is abstracted behind a service module.

**Section sources**
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

## Architecture Overview
High-level data flow:
- User visits /login and submits credentials (name + token).
- Application validates and starts a session, then redirects to /home.
- StudentShell loads the student scope, applies guards, and renders the portal UI.
- Supabase client is used throughout for data operations.
- Optional email notifications are sent via a backend route.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login Page<br/>app/login/page.jsx"
participant S as "StudentShell<br/>src/components/StudentShell.jsx"
participant SC as "Supabase Client<br/>src/supabaseClient.js"
participant DB as "Supabase Database"
U->>L : Submit name + token
L->>L : Validate inputs
L->>SC : Authenticate and start session
SC->>DB : Query user/session data
DB-->>SC : Return student record
SC-->>L : Session established
L-->>U : Redirect to /home
U->>S : Load portal routes
S->>SC : Fetch student scope
SC->>DB : Read profile/settings
DB-->>SC : Scope data
SC-->>S : Ready state
S-->>U : Render dashboard and features
```

**Diagram sources**
- [app/login/page.jsx:1-6](file://app/login/page.jsx#L1-L6)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Prerequisites
- Node.js: Use a version compatible with Next.js 16.x and React 19.x. The lockfile indicates some Supabase dependencies require Node >= 22.0.0.
- Package manager: npm or yarn.
- Environment variables: See Environment Variables section below.

Recommended Node.js version: 22.x (to satisfy dependency engines).

**Section sources**
- [package.json:1-31](file://package.json#L1-L31)
- [package-lock.json:1436-1458](file://package-lock.json#L1436-L1458)

### Installation Steps
1. Clone the repository.
2. Install dependencies:
   - npm install
   - or yarn install
3. Configure environment variables:
   - Create .env.local at the project root.
   - Add required variables (see Environment Variables section).
4. Start the development server:
   - npm run dev
5. Open http://localhost:3000 in your browser.

Verification:
- The login page should load without errors.
- If Supabase variables are missing, Supabase-related features will fail; ensure they are set.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)

### Environment Variables
Required variables:
- NEXT_PUBLIC_SUPABASE_URL: Your Supabase project URL.
- NEXT_PUBLIC_SUPABASE_ANON_KEY: Your Supabase anonymous key.

Optional variables:
- NEXT_PUBLIC_ADMIN_URL: Admin panel URL (if applicable).
- NEXT_PUBLIC_WEBSITE_URL: School website link shown in the portal header.

Where they are used:
- next.config.mjs exposes them to the Next.js build/runtime.
- src/supabaseClient.js uses the Supabase URL and anon key to initialize the client.
- src/components/StudentShell.jsx conditionally shows a link to the school website when NEXT_PUBLIC_WEBSITE_URL is set.

Important notes:
- All NEXT_PUBLIC_* variables are exposed to the browser. Do not store secrets here.
- Keep .env.local out of version control.

**Section sources**
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/components/StudentShell.jsx:170-186](file://src/components/StudentShell.jsx#L170-L186)

### Initial Setup for Supabase Integration
Steps:
1. Create a Supabase project and obtain:
   - Project URL
   - Anonymous public key
2. Add these values to .env.local as NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
3. Ensure the following tables exist in your Supabase database:
   - jmis_userauth
   - jmis_teacherauth
   - devauth
   - jmis_secretaryauth
   - jmis_settings (for email recipients)
4. Seed initial data if needed:
   - Add at least one admin email to jmis_userauth for testing.
   - Optionally add adminEmail and additionalemails to jmis_settings for email notifications.

How the app uses Supabase:
- The Supabase client is initialized with the provided URL and anon key.
- Auth utilities fetch role lists from the auth tables.
- Email notification service reads recipients from jmis_settings and calls /api/send-email.

```mermaid
flowchart TD
A["Start Dev Server"] --> B["Load .env.local"]
B --> C{"Supabase URL & Anon Key present?"}
C --> |Yes| D["Initialize Supabase Client"]
C --> |No| E["Warn about missing env vars"]
D --> F["Fetch Roles from Auth Tables"]
F --> G{"Tables exist?"}
G --> |Yes| H["App works normally"]
G --> |No| I["Handle missing tables gracefully"]
H --> J["Use jmis_settings for email recipients"]
I --> J
```

**Diagram sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

**Section sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

### Development Workflow
Common tasks:
- Run development server: npm run dev
- Build for production: npm run build
- Start production server: npm run start
- Lint code: npm run lint

Development tips:
- Keep .env.local updated with Supabase credentials.
- Use the built-in Next.js dev tools for debugging.
- Check browser console for Supabase or network errors.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)

### Login Flow
The student login requires:
- Full name (as registered in the school)
- Access token (issued by the school, same as result slip token)

Flow:
- Validate inputs.
- Authenticate and start session.
- Redirect to /home on success.
- Show toast messages for errors.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "StudentLogin<br/>src/components/StudentLogin.jsx"
participant R as "Router"
participant P as "Portal Home<br/>/home"
U->>L : Enter name + token
L->>L : Validate fields
L->>L : authenticateStudent()
alt Success
L->>R : Navigate to /home
R-->>P : Render dashboard
else Failure
L->>L : Show error toast
end
```

**Diagram sources**
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)

**Section sources**
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)

### Student Shell and Navigation
Responsibilities:
- Enforce authentication before rendering protected routes.
- Manage session state and handle logout.
- Provide sidebar navigation to all student features.
- Display optional school website link based on NEXT_PUBLIC_WEBSITE_URL.

```mermaid
classDiagram
class StudentShell {
+state phase
+scope
+resolve()
+signOut()
}
class StudentLogin {
+signIn()
}
class SupabaseClient {
+createClient(url, key)
}
StudentShell --> SupabaseClient : "uses"
StudentLogin --> StudentShell : "navigates to"
```

**Diagram sources**
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [app/(student)/layout.js:1-8](file://app/(student)/layout.js#L1-L8)
- [src/components/StudentShell.jsx:1-193](file://src/components/StudentShell.jsx#L1-L193)

### Email Notifications
Purpose:
- Send email notifications for CRUD operations.
- Read recipients from jmis_settings table.

Behavior:
- Reads adminEmail and additional comma-separated emails.
- Calls /api/send-email with subject, message, and recipients.
- Logs status and returns success/failure results.

```mermaid
flowchart TD
A["Trigger Notification"] --> B["Read Recipients from jmis_settings"]
B --> C{"Recipients Found?"}
C --> |No| D["Return error: No recipients configured"]
C --> |Yes| E["POST /api/send-email"]
E --> F{"Response OK?"}
F --> |Yes| G["Return success with messageId"]
F --> |No| H["Return error with details"]
```

**Diagram sources**
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

**Section sources**
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)

## Dependency Analysis
Key runtime dependencies:
- next: 16.1.0
- react: 19.2.3
- react-dom: 19.2.3
- @supabase/supabase-js: ^2.89.0
- bootstrap: ^5.3.8
- react-bootstrap: ^2.10.10
- react-icons: ^5.5.0
- react-toastify: ^11.0.5

Dev dependencies include ESLint, TypeScript types, and Next.js ESLint config.

```mermaid
graph LR
N["next@16.1.0"] --> R["react@19.2.3"]
N --> RD["react-dom@19.2.3"]
SB["@supabase/supabase-js@^2.89.0"] --> DB["Supabase Backend"]
BT["bootstrap@^5.3.8"] --> UI["UI Styling"]
RB["react-bootstrap@^2.10.10"] --> UI
RT["react-toastify@^11.0.5"] --> UI
RI["react-icons@^5.5.0"] --> UI
```

**Diagram sources**
- [package.json:11-20](file://package.json#L11-L20)

**Section sources**
- [package.json:1-31](file://package.json#L1-L31)

## Performance Considerations
- Keep Supabase queries efficient; avoid unnecessary re-renders by memoizing derived data where appropriate.
- Use Next.js built-in optimizations (e.g., image optimization, static generation where possible).
- Minimize heavy computations in the client; offload to server-side APIs if needed.
- Monitor bundle size and lazy-load non-critical components.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing Supabase environment variables:
  - Symptom: Supabase client fails to initialize; data requests fail.
  - Fix: Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.
- Missing auth tables:
  - Symptom: Errors when fetching roles or users.
  - Fix: Create jmis_userauth, jmis_teacherauth, devauth, and jmis_secretaryauth tables.
- Email notifications not sending:
  - Symptom: Warning about no recipients configured.
  - Fix: Add adminEmail and/or additionalemails to jmis_settings.
- Website link not visible:
  - Symptom: Header does not show school website link.
  - Fix: Set NEXT_PUBLIC_WEBSITE_URL in .env.local.
- Login fails:
  - Symptom: Toast error indicating invalid name/token.
  - Fix: Verify the student’s full name matches the registration and the access token is correct.

Verification steps:
- Confirm .env.local contains required variables.
- Ensure Supabase project is active and accessible.
- Verify database tables exist and contain test data.
- Run npm run dev and open http://localhost:3000.
- Attempt login with valid credentials and confirm redirection to /home.

**Section sources**
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [src/components/StudentShell.jsx:170-186](file://src/components/StudentShell.jsx#L170-L186)
- [src/components/StudentLogin.jsx:1-98](file://src/components/StudentLogin.jsx#L1-L98)

## Conclusion
You now have the prerequisites, installation steps, environment setup, and development workflow to run the JMI School Student Portal locally. With Supabase configured and the required tables present, you can explore the student features, test authentication, and extend functionality as needed.

[No sources needed since this section summarizes without analyzing specific files]