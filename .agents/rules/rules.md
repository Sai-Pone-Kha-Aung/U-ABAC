# U-ABAC Monorepo, TypeScript & Context Optimization Rules

## Project Context

- **Repository:** `u-abac` — Attribute-Based Access Control (ABAC) monorepo using Turborepo v2+ and `pnpm` (v11+) workspaces.
- **Apps (`apps/*`):**
  - `@u-abac/frontend` (`apps/frontend`, port `3000`): Next.js 16 + React 19 + Tailwind CSS v4.
  - `@u-abac/admin` (`apps/admin`, port `3001`): React 19 + Vite 6 + React Router + Tailwind CSS v4.
  - `@u-abac/backend` (`apps/backend`, port `4000`): Express 4 + TypeScript (ESM / `NodeNext`) ABAC PEP/PDP API.
- **Packages (`packages/*`):**
  - `@u-abac/database` (`packages/database`): Prisma 7 + SQLite (`@prisma/adapter-better-sqlite3`).
  - `@u-abac/types` (`packages/types`): Shared ABAC models, policy types, and `ApiResponse<T>` DTOs.
  - `@u-abac/typescript-config` (`packages/typescript-config`): Shared `tsconfig` presets (`base.json`, `nextjs.json`, `node.json`, `react-library.json`).
- Extend `@u-abac/typescript-config` with TypeScript strict mode (`strict: true`) across all workspaces.
- Never use `any` — use `unknown` with type guards or explicit interfaces from `@u-abac/types`.

## Context & File-Reading Protocol (Strict)

- **CodeGraph First (When Available):** Query CodeGraph before falling back to grep or direct file reads.
  - **MCP (Main Agent):** Use `codegraph_explore` for architectural questions, call flows, route-to-handler tracing, symbol definitions, and impact/blast-radius checks. Treat verbatim source returned by `codegraph_explore` as already read—do not re-read the same file unless a staleness warning (`⚠️`) indicates pending edits.
  - **CLI (Subagents / Shell):** When MCP tools are unavailable and `./node_modules/.bin/codegraph` is installed, use `./node_modules/.bin/codegraph explore "<query>"`, `node <symbol|file>`, `callers <symbol>`, `impact <symbol>`, or `affected`.
- **No Full-File Reads (>120 lines):** Never read an entire file if it exceeds 120 lines.
- **Windowed Reads Only:** When direct file reads are needed (e.g., to edit a file or inspect live unindexed edits), read ONLY the relevant 30–60 line window around the target symbol (`StartLine` / `EndLine`).
- **Package Barrel Inspection:** When consuming `@u-abac/*` packages, inspect `package.json` or `src/index.ts` type definitions first. Never read internal implementation files in `packages/*` unless modifying that package.
- **Workspace Isolation:** When working on an app under `apps/*`, never scan or read files inside sibling apps unless coordinating a cross-app contract change.
- **Targeted Edits:** Always use targeted diff edits. Never rewrite entire files.

## Turborepo & Monorepo Architecture

- **Workspace Management:** Use `pnpm` exclusively. Target specific workspaces when adding dependencies or running scripts: `pnpm --filter @u-abac/<workspace> add <package>` or `pnpm --filter @u-abac/<workspace> <script>`. Never install app-specific dependencies at the root.
- **Internal Dependencies:** Reference internal workspace packages via the `workspace:*` protocol (e.g., `"@u-abac/types": "workspace:*"`, `"@u-abac/database": "workspace:*"`).
- **Task Orchestration:** Execute tasks via `pnpm turbo run <task> --filter=@u-abac/<app>...` or root scripts (`dev`, `dev:api`, `dev:web`, `dev:admin`, `build`, `lint`, `check-types`, `db:generate`, `db:push`, `db:seed`, `db:migrate`, `db:studio`).
- **Standardized Scripts:** Ensure every app and package defines standard lifecycle scripts matching `turbo.json` (`build`, `lint`, `check-types`, `dev`, or `db:*` for `@u-abac/database`).
- **Caching & Artifact Integrity:** Correctly specify task `inputs` and `outputs` in `turbo.json`. Never manually modify or commit `.turbo`, `.next`, `dist`, or local SQLite database files.
- **Cache Invalidation & Environment Variables:** Declare environment variables affecting builds in `turbo.json` under `globalEnv`, task `env` arrays, or `inputs: ["$TURBO_DEFAULT$", ".env*"]`.
- **Package Boundaries:** Apps under `apps/*` must remain strictly decoupled; never import code across sibling apps directly. Shared code and DTOs must live in `packages/*` under `@u-abac/*`.
- **Persistent / Dev Tasks:** Long-running tasks (`dev`, `db:studio`) must have `"cache": false` and `"persistent": true` in `turbo.json`.

## TypeScript & General Coding Standards

- Annotate all exported function return types explicitly — never rely on inference for public APIs.
- Use discriminated unions for state machines: `type State = { status: 'idle' } | { status: 'error'; message: string }`.
- Use generic types for reusable utilities and hooks.
- Prefer named exports. Use default exports only for Next.js route files (`page.tsx`, `layout.tsx`, etc.) or route-level page components where required by the framework.
- Keep component files under 200–300 lines and utility/module files under 300–400 lines. Split larger files into smaller modules.
- Co-locate tests, stories, and styles with their source file.
