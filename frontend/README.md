# Doctor Tracker — Frontend

Next.js 16 (App Router) + React 19 + TypeScript client for the Doctor Tracker API.

**This file is how to run it locally, without Docker.** Docker/production is
in the [root README](../README.md).

---

## Prerequisites

- **Node.js 20+**
- **The backend running on `http://localhost:5000`** — see [../backend/README.md](../backend/README.md).
  Start it first; nothing here works without it.

---

## Run it

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev             # http://localhost:3000
```

Log in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you seeded on the backend.

The header carries a live API status badge, so a misconfigured `NEXT_PUBLIC_API_BASE_URL` is
visible the moment the page loads rather than at the first failed request.

---

## Environment

`.env.local`:

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | **yes** | Backend URL **including** `/api`, no trailing slash — `http://localhost:5000/api` |
| `NEXT_PUBLIC_APP_NAME` | no | Defaults to `Doctor Tracker` |

Both are validated by Zod in [src/lib/env.ts](src/lib/env.ts) at module load, so a missing or
malformed value fails loudly instead of producing requests to `undefined/...`.

Everything is `NEXT_PUBLIC_*` and therefore shipped to the browser — no secret belongs in this app.
The session is an HttpOnly cookie set by the backend, so there is no token here to configure.

---

## Scripts

| Script | Does |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

`npm run typecheck` needs `.next/types` to exist, so run `npm run build` (or `npm run dev`) at
least once first — Next generates the `PageProps` / `LayoutProps` helper types during the build.

---

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16, App Router, React 19 |
| Language | TypeScript, `strict` + `noUncheckedIndexedAccess` |
| Styling | Tailwind CSS v4 (CSS-first config) |
| Components | shadcn/ui (Radix + Lucide) |
| Server state | TanStack Query v5 over Axios |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Theme | next-themes (light/dark, no hydration flash) |

---

## Structure

```text
src/
├── app/
│   ├── (app)/            routes rendered inside the application shell
│   ├── login/            the one public route
│   ├── layout.tsx        fonts, metadata, providers, Toaster
│   └── providers.tsx     TanStack Query, next-themes, tooltips
├── components/
│   ├── ui/               design-system primitives (shadcn/ui + our own)
│   ├── layout/           shell, sidebar, header, nav, theme toggle, user menu
│   ├── dashboard/        KPI cards and charts
│   ├── doctors/          doctor screens
│   └── patients/         patient screens
├── hooks/                TanStack Query hooks, one per use case
├── lib/                  axios instance, env, query client/keys/params, cn()
├── services/             one function per endpoint, returns unwrapped data
├── types/                API contracts, mirrored from the backend
└── validators/           Zod schemas shared by forms and query params
```

**Data flow:** `component → hook (useQuery/useMutation) → service → http → axios`

Components never call a service or Axios directly, and nothing fetches in a `useEffect` — server
state lives in TanStack Query. [services/http.ts](src/services/http.ts) unwraps the backend's
`{ success, message, data, meta? }` envelope so callers get plain `T`, and
[lib/api-error.ts](src/lib/api-error.ts) turns every failure into an `ApiError` carrying `status`,
`message` and field-level `errors` — which feed straight into React Hook Form's `setError`.

---

## Local gotchas

| Symptom | Cause |
|---|---|
| Blank page, console error about env | `.env.local` missing — copy it from `.env.example` |
| Every request fails / API badge red | Backend isn't running on port 5000, or the URL is missing `/api` |
| Login succeeds then bounces back to `/login` | The cookie was rejected — the backend's `CLIENT_URL` must be exactly `http://localhost:3000` |
| Cleared search box returns a `422` | Empty values must be dropped before the wire — that's [lib/query-params.ts](src/lib/query-params.ts) |
| `npm run typecheck` errors on `PageProps` | Run `npm run build` once to generate `.next/types` |
