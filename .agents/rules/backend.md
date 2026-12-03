# Express, Prisma & ABAC Engine Rules (`@u-abac/backend`, `@u-abac/database`, `@u-abac/types`)

Applies to `@u-abac/backend` (`apps/backend`, port `4000`), `@u-abac/database` (`packages/database`), and `@u-abac/types` (`packages/types`).

## Express & TypeScript ESM (`apps/backend`)

- `@u-abac/backend` is an ESM package (`"type": "module"`, `"moduleResolution": "NodeNext"`). Always include explicit `.js` extensions on relative TypeScript imports (e.g., `import { evaluateAccessPDP } from './services/pdp.js'`).
- Return a consistent `ApiResponse<T>` envelope from `@u-abac/types` (`{ success: true, data }` or `{ success: false, error }`) with accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `500`).
- Never use `any` in route handlers, request bodies, or `catch` blocks—narrow `unknown` errors safely (`err instanceof Error ? err.message : 'Unknown error'`) and validate incoming `req.body`, `req.params`, and `req.query` payloads before passing them to Prisma or the PDP.
- Keep `src/index.ts` clean as the app grows: extract route groups into `src/routes/`, business logic into `src/services/`, and Express middleware into `src/middleware/`.

## ABAC Architecture (PEP / PDP / Audit)

- **Fail-Closed Default:** Access decisions must default to `DENY` (`allowed: false`) when no matching `PERMIT` rule applies or when evaluation encounters missing/invalid attributes.
- **Explicit Deny Precedence:** Within a matched policy, an explicit `DENY` rule immediately overrides `PERMIT`.
- **Priority Ordering:** Policies are evaluated deterministically in descending `Policy.priority` order, matching `resourceType` or wildcard `'*'`.
- **PEP Middleware (`src/middleware/abac.ts`):** Protect resource endpoints with `authorizeABAC(action, resolveResource)` rather than duplicating ad-hoc role checks so policy enforcement is never bypassed.
- **Clearance Ranking:** Clearance/classification comparisons (`GTE` / `LTE`) must use the canonical rank order: `PUBLIC < INTERNAL < CONFIDENTIAL < TOP_SECRET`.
- **Auditability:** Record authorization decisions in `AccessAuditLog` (`userId`, `resourceType`, `resourceId`, `action`, `decision`, `reason`, `ipAddress`) without crashing the request if audit logging fails.

## Prisma & Database (`packages/database`)

- `@u-abac/database` uses Prisma 7 with SQLite via `@prisma/adapter-better-sqlite3`. Always import the singleton `prisma` client from `@u-abac/database` rather than instantiating `new PrismaClient()` in apps.
- Whenever `packages/database/prisma/schema.prisma` changes:
  1. Run `pnpm run db:generate` (and `pnpm run db:push` or `pnpm run db:migrate`) from the workspace root.
  2. Update `packages/database/src/seed.ts` (keeping it idempotent) if required fields or models changed.
  3. Keep shared domain types in `packages/types/src/index.ts` in sync with Prisma models and unions (`Role`, `ClearanceLevel`, `ActionType`, `PolicyEffect`).
- When parsing JSON stored in SQLite `String` columns (`PolicyRule.conditions`, `Resource.metadata`), wrap `JSON.parse` in safe error handling and validate the parsed structure.
- Never commit generated database artifacts (`*.db`, `*.db-journal`).

## Shared Types (`packages/types`)

- Define all cross-app ABAC models and API DTOs (`SubjectAttributes`, `ResourceAttributes`, `EnvironmentAttributes`, `ABACCondition`, `ABACPolicyRule`, `ABACPolicy`, `AccessDecisionRequest`, `AccessDecisionResponse`, `ApiResponse<T>`, `UserSummary`) in `packages/types/src/index.ts`.
- Keep `@u-abac/types` dependency-free so it can be imported safely across Next.js, Vite, and Express.
