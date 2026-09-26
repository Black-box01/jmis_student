# Deployment Guide

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [next.config.mjs](file://next.config.mjs)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [app/layout.jsx](file://app/layout.jsx)
- [app/page.jsx](file://app/page.jsx)
- [app/login/page.jsx](file://app/login/page.jsx)
- [src/components/StudentLogin.jsx](file://src/components/StudentLogin.jsx)
- [src/utils/studentScope.js](file://src/utils/studentScope.js)
- [eslint.config.mjs](file://eslint.config.mjs)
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
This guide explains how to build, configure, and deploy the JMI School Student Portal built with Next.js. It covers development builds, production optimizations, environment variables for Supabase and application settings, hosting requirements, scaling considerations, CI/CD integration, monitoring and logging, security best practices, rollback procedures, backups, and maintenance tasks.

## Project Structure
The project is a Next.js App Router application with client-side components and utilities that integrate with Supabase for authentication and data access. Key areas:
- app/: Route definitions and root layout
- src/: Shared components, utilities, styles, and Supabase client
- public/: Static assets (e.g., favicon, logo)
- Configuration files for Next.js, ESLint, and dependencies

```mermaid
graph TB
A["Next.js App Router<br/>Routes"] --> B["Root Layout<br/>Styles & Metadata"]
A --> C["Login Page"]
C --> D["Student Login Component"]
D --> E["Supabase Client"]
D --> F["Student Scope & Session Utils"]
E --> G["Supabase Backend"]
```

**Diagram sources**
- [app/layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [app/page.jsx:1-22](file://app/page.jsx#L1-L22)
- [app/login/page.jsx:1-5](file://app/login/page.jsx#L1-L5)
- [src/components/StudentLogin.jsx:1-53](file://src/components/StudentLogin.jsx#L1-L53)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

**Section sources**
- [package.json:1-31](file://package.json#L1-L31)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)
- [app/layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [app/page.jsx:1-22](file://app/page.jsx#L1-L22)
- [app/login/page.jsx:1-5](file://app/login/page.jsx#L1-L5)
- [src/components/StudentLogin.jsx:1-53](file://src/components/StudentLogin.jsx#L1-L53)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/studentScope.js:1-115](file://src/utils/studentScope.js#L1-L115)

## Core Components
- Build and runtime scripts are defined in package.json for development, building, and serving the app.
- Environment variables are declared in next.config.mjs and consumed by the Supabase client and UI logic.
- The Supabase client is initialized with public credentials and used across the app for authenticated operations.
- The root layout sets global CSS and metadata; the root page redirects based on session state.

Key responsibilities:
- Build pipeline: dev, build, start via Next.js CLI
- Environment configuration: Supabase URL and anon key, plus admin and website URLs
- Data layer: Supabase client initialization and usage in student scope utilities
- Routing and navigation: Root redirect to login or dashboard based on stored session

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [next.config.mjs:2-8](file://next.config.mjs#L2-L8)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/layout.jsx:1-19](file://app/layout.jsx#L1-L19)
- [app/page.jsx:1-22](file://app/page.jsx#L1-L22)

## Architecture Overview
The portal uses Next.js App Router with client components. Authentication is token-based using a result token validated against Supabase. On successful authentication, a lightweight session is stored locally and revalidated on load.

```mermaid
sequenceDiagram
participant U as "User Browser"
participant N as "Next.js App"
participant L as "StudentLogin Component"
participant S as "studentScope.js"
participant SB as "Supabase Client"
participant DB as "Supabase Database"
U->>N : Visit /login
N-->>U : Render StudentLogin
U->>L : Submit name + token
L->>S : authenticateStudent(name, token)
S->>SB : Query jmis_student by token and name
SB->>DB : Execute query
DB-->>SB : Student row or null
SB-->>S : Result
S-->>L : Student object or null
alt Success
L->>S : startStudentSession(student)
L->>N : Navigate to /home
else Failure
L->>U : Show error toast
end
```

**Diagram sources**
- [app/login/page.jsx:1-5](file://app/login/page.jsx#L1-L5)
- [src/components/StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)
- [src/utils/studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Build Process and Environments
- Development: Run the development server with hot reloading.
- Production build: Generate optimized static and server artifacts.
- Start: Serve the production build.

Environment variables:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- NEXT_PUBLIC_ADMIN_URL
- NEXT_PUBLIC_WEBSITE_URL

These are exposed to the browser at build time via Next.js configuration.

Operational notes:
- Use separate environment files per environment (development, staging, production).
- Ensure all NEXT_PUBLIC_* variables are set before building to avoid runtime errors.

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [next.config.mjs:2-8](file://next.config.mjs#L2-L8)

### Supabase Integration and Credentials
- The Supabase client is created with public URL and anon key.
- Authentication validates a student’s full name and result token against the database.
- A local session stores minimal identifiers and token for subsequent requests.

Security note:
- Only public keys are used on the client; enforce Row Level Security policies on the Supabase side to protect data.

**Section sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/studentScope.js:64-77](file://src/utils/studentScope.js#L64-L77)
- [src/utils/studentScope.js:30-45](file://src/utils/studentScope.js#L30-L45)

### Routing and Navigation
- Root route redirects signed-in users to the dashboard and others to login.
- Login page renders the student login component.
- After successful sign-in, navigation proceeds to the home dashboard.

**Section sources**
- [app/page.jsx:1-22](file://app/page.jsx#L1-L22)
- [app/login/page.jsx:1-5](file://app/login/page.jsx#L1-L5)
- [src/components/StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)

### Error Handling and User Feedback
- Login flow shows user-friendly error messages via toast notifications.
- Network or validation errors are caught and surfaced to the user.

**Section sources**
- [src/components/StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)

## Dependency Analysis
External dependencies relevant to deployment:
- Next.js runtime and build tooling
- Supabase JS client for data and auth
- React and Bootstrap for UI

```mermaid
graph LR
P["package.json"] --> N["next"]
P --> R["react / react-dom"]
P --> SB["@supabase/supabase-js"]
P --> BS["bootstrap"]
CFG["next.config.mjs"] --> ENV["NEXT_PUBLIC_* env vars"]
ENV --> SB
```

**Diagram sources**
- [package.json:11-19](file://package.json#L11-L19)
- [next.config.mjs:2-8](file://next.config.mjs#L2-L8)

**Section sources**
- [package.json:11-19](file://package.json#L11-L19)
- [next.config.mjs:2-8](file://next.config.mjs#L2-L8)

## Performance Considerations
- Prefer static generation where possible for pages that do not require runtime data. For this app, most features rely on client-side interactions and Supabase calls, so typical Next.js client rendering applies.
- Minimize bundle size by avoiding unnecessary imports and leveraging code splitting provided by Next.js.
- Cache Supabase responses appropriately using Supabase features and ensure efficient queries.
- Use CDN caching for static assets in public/.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables: Ensure all NEXT_PUBLIC_* variables are set during build and runtime.
- Supabase connection failures: Verify Supabase URL and anon key; check network connectivity and CORS settings on the Supabase project.
- Login failures: Confirm the student’s full name matches exactly and the token is valid. Check database permissions and Row Level Security policies.
- Build-time errors: Validate Node.js version compatibility and reinstall dependencies if necessary.

**Section sources**
- [next.config.mjs:2-8](file://next.config.mjs#L2-L8)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/components/StudentLogin.jsx:22-41](file://src/components/StudentLogin.jsx#L22-L41)

## Conclusion
This guide outlined the build process, environment configuration, architecture, and operational considerations for deploying the JMI School Student Portal with Next.js and Supabase. Follow the steps to set up environments, secure credentials, optimize performance, and implement robust CI/CD, monitoring, and maintenance practices.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### A. Environment Variables Reference
Required variables:
- NEXT_PUBLIC_SUPABASE_URL: Supabase project URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY: Public anon key for client access
- NEXT_PUBLIC_ADMIN_URL: Admin portal URL (if used by the app)
- NEXT_PUBLIC_WEBSITE_URL: Public website URL (if used by the app)

Set these in your hosting platform’s environment configuration and ensure they are available during both build and runtime.

**Section sources**
- [next.config.mjs:2-8](file://next.config.mjs#L2-L8)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

### B. Hosting Requirements and Scaling
- Runtime: Node.js-compatible host that supports Next.js apps (e.g., Vercel, Netlify, AWS Amplify, Docker-based platforms).
- Static assets: Hosted via CDN for optimal delivery.
- Scaling: Leverage platform auto-scaling; consider edge caching for static content and API acceleration for Supabase calls.

[No sources needed since this section provides general guidance]

### C. CI/CD Pipeline Integration
Recommended steps:
- Install dependencies and run lint checks
- Build the application
- Deploy artifacts to the hosting platform
- Set environment variables securely in the CI/CD system

Use platform-specific secrets management to inject environment variables during builds and deployments.

[No sources needed since this section provides general guidance]

### D. Monitoring, Logging, and Error Tracking
- Frontend errors: Integrate an error tracking service (e.g., Sentry) to capture unhandled exceptions and user-reported issues.
- Performance metrics: Enable web vitals and analytics to monitor performance and user experience.
- Logs: Centralize logs from your hosting platform and any backend services.

[No sources needed since this section provides general guidance]

### E. Security Considerations
- HTTPS: Enforce HTTPS on your hosting platform and domain.
- CORS: Configure Supabase CORS to allow only trusted origins.
- Secrets: Never commit secrets; use environment variables and secret managers.
- Access control: Implement Row Level Security policies in Supabase to restrict data access based on tokens and roles.

[No sources needed since this section provides general guidance]

### F. Rollback Procedures and Backups
- Rollbacks: Maintain previous build artifacts; use your hosting platform’s rollback feature to revert to a known good version quickly.
- Backups: Schedule regular backups of Supabase data and configurations; test restore procedures periodically.

[No sources needed since this section provides general guidance]

### G. Maintenance Tasks
- Update dependencies regularly and review security advisories.
- Monitor performance and error rates; adjust caching and queries as needed.
- Review and rotate Supabase anon keys periodically.

[No sources needed since this section provides general guidance]