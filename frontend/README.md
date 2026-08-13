# Doctor Tracker — Frontend

Next.js 16 (App Router) client for the Doctor Tracker API.

## Stack

| Concern    | Choice                                      |
| ---------- | ------------------------------------------- |
| Framework  | Next.js 16, App Router, React 19            |
| Language   | TypeScript, `strict` + `noUncheckedIndexedAccess` |
| Styling    | Tailwind CSS v4 (CSS-first config)          |
| Components | shadcn/ui (`radix-nova` style, Radix + Lucide) |
| Data       | TanStack Query v5 over Axios                |
| Forms      | React Hook Form + Zod                       |
| Charts     | Recharts                                    |

## Getting started

```bash
cp .env.example .env.local   # then adjust the API URL if needed
npm install
npm run dev                  # http://localhost:3000
```

The backend must be running (`cd ../backend && npm run dev`) for anything that
talks to the API. The header shows a live API status badge, so a misconfigured
`NEXT_PUBLIC_API_BASE_URL` is visible immediately.

### Scripts

| Script              | Does                          |
| ------------------- | ----------------------------- |
| `npm run dev`       | Dev server (Turbopack)        |
| `npm run build`     | Production build + typecheck  |
| `npm start`         | Serve the production build    |
| `npm run lint`      | ESLint                        |
| `npm run typecheck` | `tsc --noEmit`                |

`npm run typecheck` needs `.next/types` to exist, so run `npm run build` (or
`npm run dev`) at least once first — Next generates the `LayoutProps` /
`PageProps` helper types during the build.

## Environment

| Variable                   | Required | Notes                                             |
| -------------------------- | -------- | ------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | yes      | Backend URL **including** `/api`, no trailing slash |
| `NEXT_PUBLIC_APP_NAME`     | no       | Defaults to `Doctor Tracker`                      |

Both are validated by Zod in [`src/lib/env.ts`](src/lib/env.ts) at module load,
so a missing or malformed value fails loudly instead of producing requests to
`undefined/...`. Everything is `NEXT_PUBLIC_*` and therefore public — no secret
belongs in this app.

## Structure

```
src/
├── app/
│   ├── (app)/            routes that render inside the application shell
│   ├── layout.tsx        fonts, metadata, providers, Toaster
│   └── providers.tsx     TanStack Query, next-themes, tooltips
├── components/
│   ├── ui/               design-system primitives (shadcn/ui + our own)
│   ├── layout/           shell, sidebar, header, nav, theme toggle, user menu
│   ├── dashboard/        stat cards and charts
│   ├── doctors/          doctor screens
│   └── patients/         patient screens
├── hooks/                TanStack Query hooks, one per use case
├── lib/                  api client, env, query client, constants, cn()
├── services/             one function per endpoint, returns unwrapped data
├── types/                API contracts, mirrored from the backend
└── validators/           Zod schemas shared by forms and query params
```

### Data flow

`component → hook (useQuery/useMutation) → service → http → api (axios)`

- [`lib/api.ts`](src/lib/api.ts) — the single Axios instance. `withCredentials`
  is on because the session is an httpOnly cookie set by the backend.
- [`lib/api-error.ts`](src/lib/api-error.ts) — every failure leaves the client as
  an `ApiError` carrying `status`, `message` and field-level `errors`, so no
  component ever imports Axios. `toFieldMap()` feeds React Hook Form's `setError`.
- [`services/http.ts`](src/services/http.ts) — unwraps the backend envelope
  (`{ success, message, data, meta? }`) so callers get `T`. Use `http.getList`
  for paginated endpoints to also receive `meta`.
- [`lib/query-client.ts`](src/lib/query-client.ts) — shared defaults: 60s
  `staleTime`, no retry on 4xx, one client per server request.

[`services/health.service.ts`](src/services/health.service.ts) and
[`hooks/use-health.ts`](src/hooks/use-health.ts) are the reference example of
that chain — copy their shape for doctors and patients.

## Design system

Every colour, radius and font is a token in
[`app/globals.css`](src/app/globals.css) — components never hard-code a hex.
Neutrals carry a slight cool cast so large surfaces read as clinical; one blue
does all the accenting. Light and dark are both defined explicitly, toggled by
`next-themes` writing `.dark` on `<html>`.

Beyond the usual shadcn tokens:

- `--success` / `--warning` — status colours, with matching `Badge` variants.
  Reserved for state; never reused as a chart colour.
- `--chart-1` … `--chart-5` — the categorical palette for Recharts. Assign in
  order, never cycle. The set was checked for colour-vision separation against
  both surfaces; on light, slots 3–5 fall below 3:1 contrast, so charts using
  them need direct labels or a table view rather than colour alone.

### Components

`components/ui/` holds the primitives. Most are generated
(`npx shadcn@latest add <name>`); these are ours:

| Component         | Use                                                     |
| ----------------- | ------------------------------------------------------- |
| `EmptyState`      | request succeeded, returned nothing                     |
| `ErrorState`      | request failed — takes the query's `error` and `refetch` |
| `DataPagination`  | page state via callback, collapses to prev/next on mobile |
| `TableSkeleton`   | list loading placeholder that keeps the real headers    |
| `notify` (`lib/toast.ts`) | toasts; `notify.error` accepts a raw thrown value |

Note the current shadcn registry replaces the older `form` component with
`field` (`Field`, `FieldLabel`, `FieldError`, …). Compose those with React Hook
Form.

### Application shell

[`AppShell`](src/components/layout/app-shell.tsx) wraps everything in the
`(app)` route group: a sidebar that collapses to icons on desktop and becomes a
drawer under `md`, a sticky header, and the content column. Navigation lives in
one place — [`nav-items.ts`](src/components/layout/nav-items.ts).

## Status

Foundation and shell only. `/dashboard`, `/doctors` and `/patients` render the
shell with an empty state; their features are not implemented, and the matching
component folders are intentionally empty.
