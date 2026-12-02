# Next.js 16 & React 19 Frontend Rules (`@u-abac/frontend`)

Applies to `apps/frontend` (`@u-abac/frontend`, port `3000`).

## Stack & Styling

- Use React 19 and Next.js 16 with functional components exclusively—never class components.
- **Named React Imports:** Always import React hooks, APIs, components, and types as named imports from `'react'` (e.g., `import { useState, useEffect, Suspense, memo, cache } from 'react'` and `import type { ComponentProps } from 'react'`), then call them directly (`useState()`, `useEffect()`). Never use `React.*` namespace-prefixed calls, and avoid `import React from 'react'` or `import * as React from 'react'`.
- In React 19, `ref` is a regular prop—no `forwardRef` needed. Accept it directly in the props interface.
- Derive extended component prop types via `ComponentProps<typeof Component>`.
- Use Tailwind CSS v4 (`@tailwindcss/postcss`) for all styling—avoid CSS-in-JS or custom CSS files outside `src/app/globals.css`. Compose dynamic classes safely with `clsx` and `tailwind-merge`.
- Use `lucide-react` for icons and semantic HTML5 elements (`article`, `section`, `aside`, `nav`, `header`, `footer`, `main`) with ARIA accessibility best practices.
- Import shared ABAC models and API DTOs from `@u-abac/types` (configured in `next.config.js` `transpilePackages`). Never duplicate backend types locally.

## Project Folder Structure (`apps/frontend/src/`)

- **App Router Root (`src/app/`):** Place all routes, layouts, and route handlers inside `apps/frontend/src/app/`.
- **Route Groups:** Use route groups such as `src/app/(auth)/` for authentication flows and `src/app/(root)/` (with `(routes)/` and `(protected)/` when needed) to share layouts without altering URL paths.
- **Colocation & Private Folders:** Use private folders (`_components/`, `_hooks/`, `_lib/`) inside route segments for non-routable implementation details, and shared frontend code under `src/components/` or `src/lib/`.
- **Request Proxy (`proxy.ts`):** For Next.js 16 request interception, redirects, rewrites, or auth guards, prefer `proxy.ts` exporting `proxy(request: NextRequest)` and `config.matcher` over legacy `middleware.ts`.

## App Router & Navigation

- Co-locate `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, and `not-found.tsx` per route segment as needed.
- Use `template.tsx` instead of `layout.tsx` when fresh state is required on each navigation.
- Use `next/link` for internal navigation (`prefetch={false}` for low-probability links) and `useRouter()` from `next/navigation` for programmatic navigation.
- Read `useSearchParams`, `usePathname`, and `useParams` from `next/navigation` in Client Components, or await `params` / `searchParams` props in async Server Components.

## React Server Components & Data Fetching

- Default every component to a Server Component. Add `'use client'` only for event handlers, React hooks (`useState`, `useEffect`), or browser APIs (`localStorage`, `ResizeObserver`).
- Never import server-only modules or `@u-abac/database` directly in Client Components; talk to `@u-abac/backend` (`NEXT_PUBLIC_API_URL` / `http://localhost:4000`) for API requests.
- Wrap streaming sections in `Suspense` with skeleton fallbacks.
- Fetch data in `async` Server Components (parallelize with `Promise.all()`) and deduplicate with `cache()`.
- Use `'use cache'` or `unstable_cache` for cacheable data, and `connection()` from `next/server` to opt into dynamic rendering when needed.

## Forms, State & Component Design

- If using Server Actions (`'use server'`), validate all inputs explicitly and return typed results (`{ success: true, data: T } | { success: false, error: string }`) rather than throwing. Call `revalidatePath()` or `revalidateTag()` after mutations.
- Use composition (`children`) over excessive boolean variant props, `use(Context)` (React 19) for context consumption, and `memo()` only for expensive pure components.
- Keep state local; compute derived values during render rather than synchronizing state in `useEffect`.

## Error Handling, Performance & Security

- Handle missing resources via `notFound()` and route errors via `error.tsx`.
- Use `next/image` with explicit `sizes`, `next/font` with `display: 'swap'`, and `dynamic(() => import(...))` for heavy Client Components.
- Expose only safe, non-sensitive environment variables with the `NEXT_PUBLIC_` prefix. Never rely solely on frontend permission flags (`canRead`, `canUpdate`, `canDelete`) for security—the `@u-abac/backend` ABAC PEP/PDP is always the source of truth.
