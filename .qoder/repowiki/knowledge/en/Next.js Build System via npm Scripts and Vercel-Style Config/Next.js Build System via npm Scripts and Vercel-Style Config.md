---
kind: build_system
name: Next.js Build System via npm Scripts and Vercel-Style Config
category: build_system
scope:
    - '**'
source_files:
    - package.json
    - next.config.mjs
    - eslint.config.mjs
    - jsconfig.json
    - package-lock.json
---

## What system/approach is used

The project uses the standard Next.js build pipeline driven by `npm`/`node`. There are no custom Makefiles, shell scripts, Dockerfiles, or CI pipelines in the repository. The build toolchain is entirely defined through:

- `package.json` scripts (`dev`, `build`, `start`, `lint`) that wrap `next dev`, `next build`, `next start`, and `next lint`.
- `next.config.mjs` for environment variable exposure at build time.
- `eslint.config.mjs` (ESLint flat config) with `eslint-config-next` rules for linting.
- `jsconfig.json` for IDE/JS path resolution.

This is a minimal, framework-native setup intended to be built and deployed on platforms that understand Next.js (e.g., Vercel, any Node host).

## Key files and packages

- `package.json` — declares dependencies (`next@16.1.0`, `react@19.2.3`, `@supabase/supabase-js`, `bootstrap`, etc.) and defines the four npm scripts that constitute the entire build surface.
- `next.config.mjs` — exposes four public environment variables to the client bundle: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_ADMIN_URL`, `NEXT_PUBLIC_WEBSITE_URL`. These must be provided at build time; there is no `.env` file committed to the repo.
- `eslint.config.mjs` — flat ESLint config extending `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, with explicit `globalIgnores` for `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.
- `jsconfig.json` — JS project configuration used by Next.js and editors.
- `package-lock.json` — lockfile pinning exact dependency versions for reproducible installs.

## Architecture and conventions

- **Build entry points**: All build/test/lint commands go through `npm run <script>`; there are no top-level Make targets or shell wrappers.
- **Environment handling**: Only `NEXT_PUBLIC_*` prefixed env vars are baked into the client bundle via `next.config.mjs`. Server-only secrets are not referenced here, implying they are expected to be supplied by the runtime/host.
- **Output artifacts**: The default Next.js output directory `.next/` is gitignored (present in the tree but excluded from version control). No custom `dist/` or `out/` paths are configured.
- **Linting**: Linting is invoked via `next lint` using the modern flat config format (`eslint.config.mjs`).
- **TypeScript support**: TypeScript is listed as a devDependency and enabled through `eslint-config-next/typescript`, even though most source files use `.jsx`; TSX components exist under `src/pages_components/` (e.g., `ResultCardComponent.tsx`).

## Conventions and constraints

- **Reproducible installs**: Use `npm ci` or `npm install` with the committed `package-lock.json` to pin dependency trees.
- **Dev workflow**: Run `npm run dev` to start the Next.js development server with hot reload.
- **Production build**: Run `npm run build` to produce the optimized `.next` artifact, then `npm run start` to serve it.
- **Linting**: Run `npm run lint` to enforce Next.js + Web Vitals + TypeScript rules.
- **Environment variables**: Any client-side value must be exposed through `next.config.mjs` under the `NEXT_PUBLIC_` prefix; unexposed variables will not be available in the browser bundle.
- **No containerization or CI**: There are no `Dockerfile`, `docker-compose.yml`, GitHub Actions workflows, or other CI/CD definitions in the repository. Deployment is expected to be handled externally by a platform that natively supports Next.js builds.