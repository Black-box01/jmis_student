# Supabase Client Configuration

<cite>
**Referenced Files in This Document**
- [supabaseClient.js](file://src/supabaseClient.js)
- [next.config.mjs](file://next.config.mjs)
- [package.json](file://package.json)
- [StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
- [chatApi.js](file://src/utils/chatApi.js)
- [photo.js](file://src/utils/photo.js)
- [studentScope.js](file://src/utils/studentScope.js)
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
This document explains how the Supabase client is configured and initialized in this Next.js application, how environment variables are used to connect to a Supabase project, and how the client instance is consumed across components and utilities. It also covers security considerations for client-side usage, connection behavior, and troubleshooting guidance for common issues.

## Project Structure
The Supabase client is defined in a single module and exported as a singleton instance. Other modules import this shared instance to perform database queries, storage operations, and authentication-related flows. Environment variables are exposed to the browser via Next.js configuration so that the client can be created at runtime with the correct project URL and anonymous key.

```mermaid
graph TB
A["src/supabaseClient.js"] --> B["@supabase/supabase-js"]
C["next.config.mjs"] --> A
D["src/pages_components/StudentHome.jsx"] --> A
E["src/utils/chatApi.js"] --> A
F["src/utils/photo.js"] --> A
G["src/utils/studentScope.js"] --> A
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [StudentHome.jsx:1-10](file://src/pages_components/StudentHome.jsx#L1-L10)
- [chatApi.js:1-15](file://src/utils/chatApi.js#L1-L15)
- [photo.js:1-17](file://src/utils/photo.js#L1-L17)
- [studentScope.js:1-15](file://src/utils/studentScope.js#L1-L15)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)

## Core Components
- Supabase client module: Creates and exports a single client instance using environment variables.
- Next.js configuration: Exposes environment variables to the browser build so the client can read them at runtime.
- Consumer modules: Import the shared client to query tables, upload files, and manage sessions.

Key responsibilities:
- Centralize client creation to avoid duplicate instances.
- Read NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY from environment.
- Provide a consistent API surface across pages and utilities.

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [package.json:11-13](file://package.json#L11-L13)

## Architecture Overview
The application uses a single Supabase client instance created at module load time. Consumers import it directly and issue requests to the Supabase project. The client handles connection management internally (including retries and pooling) based on the underlying SDK behavior.

```mermaid
sequenceDiagram
participant Page as "StudentHome.jsx"
participant Utils as "chatApi.js / photo.js / studentScope.js"
participant Client as "supabaseClient.js"
participant SDK as "@supabase/supabase-js"
participant Supabase as "Supabase Service"
Page->>Client : import { supabase }
Utils->>Client : import { supabase }
Client->>SDK : createClient(URL, ANON_KEY)
Note over Client,SDK : Single instance created once per module load
Page->>Supabase : Query tables (e.g., announcements, assignments)
Utils->>Supabase : Storage operations (e.g., getPublicUrl)
Supabase-->>Page : Data or error
Supabase-->>Utils : Data or error
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [StudentHome.jsx:33-57](file://src/pages_components/StudentHome.jsx#L33-L57)
- [chatApi.js:29-53](file://src/utils/chatApi.js#L29-L53)
- [photo.js:7-16](file://src/utils/photo.js#L7-L16)
- [studentScope.js:64-76](file://src/utils/studentScope.js#L64-L76)

## Detailed Component Analysis

### Supabase Client Module
- Purpose: Create a single Supabase client instance using environment variables and export it for reuse.
- Behavior: Reads NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY and passes them to the SDK’s client factory.
- Implications: All consumers share the same client instance, which centralizes configuration and reduces overhead.

```mermaid
flowchart TD
Start(["Module Load"]) --> ReadEnv["Read NEXT_PUBLIC_SUPABASE_URL<br/>and NEXT_PUBLIC_SUPABASE_ANON_KEY"]
ReadEnv --> Create["Create Supabase client instance"]
Create --> Export["Export singleton instance"]
Export --> End(["Ready for use"])
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

### Next.js Environment Exposure
- Purpose: Make environment variables available to the browser bundle under NEXT_PUBLIC_ prefix.
- Behavior: next.config.mjs maps process.env values into the Next.js env object for the specified keys.
- Impact: Ensures the client can access the Supabase URL and anonymous key at runtime in the browser.

```mermaid
flowchart TD
Env["Environment Variables"] --> NextCfg["next.config.mjs env mapping"]
NextCfg --> Browser["Browser Runtime"]
Browser --> Client["supabaseClient.js reads NEXT_PUBLIC_*"]
```

**Diagram sources**
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [supabaseClient.js:3-7](file://src/supabaseClient.js#L3-L7)

**Section sources**
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)

### Client Usage Patterns
- Database queries: Pages and utilities call supabase.from(...).select(...) to fetch data.
- Storage operations: Utilities retrieve public URLs for files stored in buckets.
- Session validation: Utilities validate local session tokens against the database.

Examples of usage:
- Dashboard queries for announcements, assignments, and attendance.
- Chat conversation and message operations.
- Photo URL resolution from storage.
- Student scope resolution and authentication flow.

**Section sources**
- [StudentHome.jsx:33-57](file://src/pages_components/StudentHome.jsx#L33-L57)
- [chatApi.js:29-53](file://src/utils/chatApi.js#L29-L53)
- [chatApi.js:68-97](file://src/utils/chatApi.js#L68-L97)
- [photo.js:7-16](file://src/utils/photo.js#L7-L16)
- [studentScope.js:64-76](file://src/utils/studentScope.js#L64-L76)

## Dependency Analysis
- The client depends on @supabase/supabase-js and environment variables provided by Next.js.
- Consumers depend on the exported client instance; there are no direct imports of the SDK in consumer files.
- No circular dependencies are observed between the client and its consumers.

```mermaid
graph LR
SDK["@supabase/supabase-js"] --> Client["supabaseClient.js"]
NextCfg["next.config.mjs"] --> Client
Client --> StudentHome["StudentHome.jsx"]
Client --> ChatApi["chatApi.js"]
Client --> Photo["photo.js"]
Client --> Scope["studentScope.js"]
```

**Diagram sources**
- [package.json:11-13](file://package.json#L11-L13)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [StudentHome.jsx:1-10](file://src/pages_components/StudentHome.jsx#L1-L10)
- [chatApi.js:1-15](file://src/utils/chatApi.js#L1-L15)
- [photo.js:1-17](file://src/utils/photo.js#L1-L17)
- [studentScope.js:1-15](file://src/utils/studentScope.js#L1-L15)

**Section sources**
- [package.json:11-13](file://package.json#L11-L13)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)

## Performance Considerations
- Singleton client: Using a single client instance avoids redundant initialization and leverages internal connection reuse.
- Request batching: The dashboard performs parallel queries using Promise.all to reduce latency.
- Storage efficiency: Public URL retrieval is done per file; consider caching results where appropriate to minimize repeated calls.
- Pagination and limits: Queries include limits to control payload size and improve responsiveness.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables: If NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY are not set, the client will fail to connect. Ensure these are present in your environment and mapped in next.config.mjs.
- CORS errors: If you see CORS errors when calling Supabase from the browser, verify that your Supabase project allows requests from your app’s origin. Configure CORS settings in the Supabase project settings accordingly.
- Anonymous key exposure: The anonymous key is intended for client-side use but should be scoped to only the necessary resources. Use Row Level Security policies in Supabase to restrict access.
- Storage bucket permissions: When retrieving public URLs, ensure the bucket policy allows public reads if required.
- Network failures: Implement retry logic or user feedback around network requests. The SDK may handle retries internally, but UI-level handling improves resilience.

Security considerations:
- Use the anonymous key for client-side access and enforce server-side checks via Supabase RLS policies.
- Avoid embedding secrets beyond the anonymous key in client code.
- Validate and sanitize inputs before sending to Supabase to prevent injection or misuse.

Connection management:
- The client instance is created once and reused throughout the app. Connection pooling and retries are managed by the SDK.
- For long-running applications, monitor for memory leaks by ensuring event listeners and subscriptions are cleaned up in components.

**Section sources**
- [next.config.mjs:1-11](file://next.config.mjs#L1-L11)
- [supabaseClient.js:3-7](file://src/supabaseClient.js#L3-L7)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [studentScope.js:64-76](file://src/utils/studentScope.js#L64-L76)

## Conclusion
The Supabase client is configured centrally and consumed consistently across the application. Environment variables are exposed through Next.js configuration, enabling secure and flexible setup across environments. By following the recommended practices for environment configuration, security scoping, and performance optimization, the application can reliably interact with Supabase services while maintaining a clean and maintainable architecture.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Setup Examples
- Development: Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY pointing to a development Supabase project.
- Staging: Point environment variables to a staging Supabase project with appropriate RLS policies.
- Production: Use production credentials and ensure CORS and storage policies match your domain and requirements.

[No sources needed since this section provides general guidance]