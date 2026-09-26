---
kind: configuration_system
name: Next.js Environment Variable Configuration for Supabase and Public URLs
category: configuration_system
scope:
    - '**'
source_files:
    - next.config.mjs
    - src/supabaseClient.js
    - .gitignore
---

## Overview

This Next.js student portal uses the framework's built-in environment variable system — there is no custom configuration loader, YAML/TOML config files, or feature-flag library. All runtime configuration comes from `process.env` variables that are declared in `next.config.mjs` and consumed directly at the module level.

## How Variables Are Declared

In `next.config.mjs`, four variables are whitelisted via the `env` field so they are available to client-side code:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_ADMIN_URL`
- `NEXT_PUBLIC_WEBSITE_URL`

Only these four names are re-exported into the browser bundle; any other `process.env.*` access would be undefined at runtime.

## Where Variables Are Consumed

- **Supabase client** (`src/supabaseClient.js`): reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` at import time and passes them to `createClient()` from `@supabase/supabase-js`. This is the single place where the Supabase connection is configured.
- **StudentShell component** (`src/components/StudentShell.jsx`): conditionally renders a link to the school website using `process.env.NEXT_PUBLIC_WEBSITE_URL` (guarded by a truthy check).
- No other source files reference `NEXT_PUBLIC_*` variables.

## Local Secrets

The repository ships with `.env.local` (present in the tree) and ignores it via `.gitignore` (line: `.env*.local`). This is the intended location for per-machine secrets such as the Supabase URL and anon key. There is no `.env.example` file checked in, so consumers must supply their own values.

## What Is NOT Present

- No `.env.development` / `.env.production` variants are used.
- No config schema validation (no Zod, Yup, etc.).
- No feature flags or toggles.
- No centralized config object — each consumer reads `process.env` directly.
- No server-only secret handling beyond the Next.js convention of omitting the `NEXT_PUBLIC_` prefix for server-side vars (none are used in this repo).

## Conventions Observed

1. Every value needed on the client side is prefixed `NEXT_PUBLIC_` and listed in `next.config.mjs` under `env`.
2. The Supabase client is instantiated once in `src/supabaseClient.js` and exported; other modules import the client rather than reading env vars themselves.
3. Optional public URLs (e.g. `NEXT_PUBLIC_WEBSITE_URL`) are guarded with a truthy check before use.
4. Local secrets live in `.env.local` and are gitignored.