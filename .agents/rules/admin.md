# React 19 + Vite Admin Console Rules (`@u-abac/admin`)

Applies to `apps/admin` (`@u-abac/admin`, port `3001`).

## Stack & Styling

- Use React 19, Vite 6, React Router (`react-router-dom`), Tailwind CSS v4 (`@tailwindcss/vite`), and `lucide-react`.
- Use functional components exclusively—never class components.
- **Named React Imports:** Import hooks, APIs, and types as named imports from `'react'` (`import { useState, useEffect } from 'react'`, `import type { ComponentProps, ReactNode } from 'react'`). Avoid `React.*` namespace-prefixed calls.
- In React 19, accept `ref` directly as a regular prop—do not use `forwardRef`.
- Style exclusively with Tailwind CSS v4 utility classes; keep `src/index.css` minimal.
- Import shared ABAC models (`ABACPolicy`, `ABACPolicyRule`, `ABACCondition`, `UserSummary`, `ApiResponse`, etc.) from `@u-abac/types` instead of redefining them locally.

## Folder Structure (`apps/admin/src/`)

- `src/routes/AppRoutes.tsx`: Central route definitions using React Router.
- `src/layouts/`: Shared shell layouts (e.g., `DashboardLayout.tsx`) and layout-specific subcomponents under `src/layouts/components/`.
- `src/pages/<feature>/`: Feature-scoped pages (e.g., `dashboard/`, `users/`, `policies/`, `audit-logs/`). Co-locate page-only components inside each feature folder.
- `src/components/ui/`: Reusable, domain-agnostic UI primitives.

## Data Fetching, State & UX

- Communicate with `@u-abac/backend` (`VITE_API_URL` or `http://localhost:4000`) using typed `ApiResponse<T>` envelopes.
- Always handle loading, empty, and error states explicitly in admin tables, policy editors, and audit log views.
- Keep state local and derive computed values during render rather than duplicating state in `useEffect`.
- Validate policy rule payloads (`effect` as `'PERMIT' | 'DENY'`, valid `ActionType[]`, structured `ABACCondition[]`) before submitting mutations to `/api/policies`.
- Never import `@u-abac/database` or Node-only modules into the Vite client bundle.
