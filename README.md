# Doctor Tracker

**Live:** [https://mkmahmud.dev](https://mkmahmud.dev)

An admin portal for a clinic to keep track of its doctors and their patients. An admin logs in
with a single account, sees a dashboard of totals and registration trends, and manages the full
roster from there — create doctors, add patients under a doctor, search, filter, sort, paginate,
edit and delete — with every rule the data actually needs enforced on the server: a patient can
never exist without a doctor, and a doctor holding patients cannot be deleted. It is a small app
built like a real one: typed end to end, validated on both sides, sessions in an HttpOnly cookie,
and deployed on a single EC2 instance behind Nginx and a real TLS certificate.

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind v4 · shadcn/ui · TanStack Query —
Express 5 · Mongoose · MongoDB 7 · Zod — Docker · Nginx · Let's Encrypt · AWS EC2

---

## Setup

Two ways to run it. Docker is the whole stack in one command; without Docker you run the two apps
directly (see [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md)).

### Prerequisites

- Docker + Docker Compose — **or** Node.js 20+ and a local MongoDB 7
- Git

### 1. Clone and configure

```bash
git clone https://github.com/mkmahmud/doctor_ad.git doctor-tracker
cd doctor-tracker
cp .env.example .env
```

Fill in `.env`. Generate the secrets rather than inventing them:

```bash
openssl rand -base64 48                 # JWT_SECRET (must be >= 32 chars)
openssl rand -base64 24 | tr -d '/+='   # MONGO_ROOT_PASSWORD
openssl rand -base64 24 | tr -d '/+='   # MONGO_APP_PASSWORD
```

`.env.example` is the full list — every variable the stack reads:

```dotenv
DOMAIN=mkmahmud.dev                 # localhost for local Docker runs
LETSENCRYPT_EMAIL=you@example.com
CERTBOT_STAGING=0                   # 1 while testing DNS, to avoid rate limits

MONGO_DB_NAME=doctor-tracker
MONGO_ROOT_USERNAME=dtroot          # maintenance/backups only, never used by the API
MONGO_ROOT_PASSWORD=CHANGE_ME_ROOT
MONGO_APP_USERNAME=dtapp            # readWrite on MONGO_DB_NAME only
MONGO_APP_PASSWORD=CHANGE_ME_APP

JWT_SECRET=CHANGE_ME_AT_LEAST_32_CHARACTERS_LONG
JWT_EXPIRES_IN=7d

ADMIN_NAME=Admin                    # read by the seed script only
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=CHANGE_ME_STRONG_PASSWORD

NEXT_PUBLIC_APP_NAME="Doctor Tracker"
```

Three values are derived, not written: the API's `CLIENT_URL` is `https://${DOMAIN}`, its
`MONGODB_URI` is assembled from the Mongo variables, and the frontend's
`NEXT_PUBLIC_API_BASE_URL` is `https://${DOMAIN}/api` — passed as a **build argument**, because
Next.js inlines `NEXT_PUBLIC_*` at build time. Changing `DOMAIN` later means rebuilding the web
image, not restarting it.

### 2. Start the stack

```bash
docker compose build
docker compose up -d
docker compose ps          # all containers running, api/web/mongo healthy
```

### 3. Create the admin account

There is no signup endpoint by design — the first admin comes from a script. It is idempotent.

```bash
docker compose exec api node dist/scripts/seedAdmin.js
```

Log in at `http://localhost` (or `https://${DOMAIN}`) with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
Optionally load demo data: `docker compose exec api node dist/scripts/seedDemo.js`.

> **Local Docker note:** the Nginx vhost terminates TLS, so a local run either needs the
> certificate bootstrap or should skip Nginx entirely —
> `docker compose up -d mongo api web` and hit the apps directly. For everyday development,
> running the two apps with `npm run dev` is the faster loop.

---

## System architecture

```
                    Route 53: mkmahmud.dev  A → Elastic IP
                                   │
                          Internet :80 :443
                                   │
 ┌─────────────────────────────────▼──────────────────────────────────────┐
 │ EC2 instance — Docker                                                  │
 │                                                                        │
 │  ┌──────────┐  the only container publishing ports to the host         │
 │  │  nginx   │  :80 → 301 https      :443 TLS (Let's Encrypt)           │
 │  └────┬─────┘                                                          │
 │       │  /api/  ─────────►  ┌─────────┐  Express 5  ┌─────────┐        │
 │       │                     │   api   │ ──────────► │  mongo  │ :27017 │
 │       │                     └─────────┘   Mongoose  │   7.0   │        │
 │       │  /      ─────────►  ┌─────────┐             └────┬────┘        │
 │       │                     │   web   │  Next.js 16      │             │
 │       │                     └─────────┘  :3000    volume: mongo-data   │
 │  ┌────▼─────┐                                                          │
 │  │ certbot  │  renewal loop, shares the webroot + cert volumes         │
 │  └──────────┘                                                          │
 │                                                                        │
 │  network: internal (bridge) — mongo, api and web publish no ports and  │
 │  are unreachable from outside the host.                                │
 └────────────────────────────────────────────────────────────────────────┘
```

**One origin, no CORS.** The browser only ever talks to `https://mkmahmud.dev`. Nginx routes
`/api/` to Express and everything else to Next.js, so there are no preflight requests and no
cross-site cookie rules to fight — the `dt_token` cookie (`HttpOnly`, `Secure`) just works.

**Request flow, front to back:**

```
component → hook (TanStack Query) → service → axios → nginx /api → Express
   route → rate limit → auth guard → Zod validation → controller → service → Mongoose → MongoDB
```

Each layer has one job and does not reach past it. Controllers never query the database and
services never touch `req`/`res`, so the business logic is testable without an HTTP layer around
it. On the client, components never call Axios or a service directly and nothing fetches in a
`useEffect` — all server state lives in TanStack Query.

Every response uses one envelope (`{ success, message, data, meta? }` or
`{ success: false, message, errors? }`), so the client parses the same shape everywhere and one
error class carries field-level failures straight into the form that caused them.

Detail lives in [backend/docs/backend.md](backend/docs/backend.md) (API reference, query design,
aggregation plans), [backend/docs/DATABASE.md](backend/docs/DATABASE.md) (schema and indexes) and
[backend/docs/frontend.md](backend/docs/frontend.md) (client structure).

---

## Technical decisions

### 1. The session is an HttpOnly cookie, not a token in `localStorage`

The common approach is to return the JWT in the login response and have the client store it,
usually in `localStorage`, then attach it as an `Authorization` header. That is simple and it is
also the reason a single XSS bug becomes a full account takeover: anything running in the page can
read `localStorage`.

Here the token is **never in the response body**. Login sets it as an `HttpOnly` cookie (`dt_token`)
that JavaScript cannot read; the browser attaches it automatically on every request because the
Axios instance runs with `withCredentials: true`. There is nothing for the frontend to store,
refresh, or accidentally log.

What it costs, and how each cost is paid:

- **Cookie attributes have to be environment-aware.** Locally that's `SameSite=Lax` with `Secure`
  off, since localhost is plain HTTP; in production it's `Secure` with the site served entirely
  over HTTPS. `app.set('trust proxy', 1)` is what lets Express see `X-Forwarded-Proto` from Nginx
  and issue a `Secure` cookie at all.
- **Logout has to be a server round trip** — a client cannot delete an HttpOnly cookie — so
  `POST /api/auth/logout` exists because of this decision rather than because the spec asked for it.
- **CORS becomes real.** `CLIENT_URL` cannot be `*` once credentials are sent. Serving both apps
  from one origin in production sidesteps the problem entirely.

One related choice: the user is re-read from the database on every request rather than trusted from
the token claims, so a deleted or demoted account loses access immediately instead of at token
expiry.

### 2. TanStack Query for server state, instead of Redux or Context

Almost nothing in this app is client state. It is doctors, patients and dashboard stats — data that
lives in MongoDB, that other people can change, and that the UI is only ever displaying a cached
copy of. Redux (or a Context + `useReducer` store) models that as *your* state: you write the
fetching thunk, the loading flag, the error field, the normalized cache, the invalidation on every
mutation, and the "did this page already load" bookkeeping. That is a few hundred lines of
boilerplate to reimplement caching, badly.

TanStack Query treats it as what it is — a cache of someone else's state — and the reducer
disappears. What the app gets for free:

- **Deduplication and a 60s `staleTime`.** Navigating back to a list doesn't refetch it; the
  dashboard and the tables can ask for the same thing without coordinating.
- **Hierarchical cache keys** (`["doctors"] → ["doctors","list"] → […, query]`), so a mutation
  invalidates a whole branch without knowing which filter combinations happen to be cached.
- **`keepPreviousData`**, which holds the current page on screen while the next one loads — the
  difference between a table that pages smoothly and one that blanks on every click.
- **Retries that skip 4xx**, since a `422` will never succeed by trying again.

The genuinely client-side state left over — dialog open/closed, the debounced search box, filter
inputs — is small, local, and lives in `useState` next to the component that owns it. A global store
would not have made any of it simpler. Theme is the one thing that is app-wide, and `next-themes`
already handles it including the pre-hydration flash.

The tradeoff: two mental models instead of one, and a team has to learn where the boundary is.
"Does the server own this?" turned out to be a clean enough line to answer every time it came up.

---

## Visual evidence

**1. Login — desktop.** Split layout, branded panel beside the form. Errors come back per field
from the API's validation envelope.

![Login — desktop](public/1.jpeg)

**2. Dashboard — desktop.** Four KPI cards, patient registrations over time, patients per doctor,
and an exact-count table below. The range selector scopes the series; the totals stay all-time.

![Dashboard — desktop](public/2.jpeg)

**3. Doctors — desktop.** Search-as-you-type across name and specialization, exact filters for
specialization and hospital, a date range, and a per-row link into that doctor's patients.

![Doctors — desktop](public/3.jpeg)

**4. Dashboard — mobile.** The sidebar collapses to a sheet and the KPI row stacks; the charts keep
their full detail rather than being hidden at small widths.

<img src="public/4.jpeg" alt="Dashboard — mobile" width="320">

**5. Doctors — mobile.** Filters stack into a single column and the table scrolls horizontally
inside its own container, so the page itself never does.

<img src="public/6.jpeg" alt="Doctors — mobile" width="320">

Light and dark themes are both supported — the toggle sits in the header.

---

## Deployment — AWS EC2 with a live domain

The whole stack runs in Docker on **one EC2 instance**.  
 

**Verify a deploy:**

```bash
curl -sI http://mkmahmud.dev | head -3          # 301 → https
curl -s  https://mkmahmud.dev/api/health        # status ok, database connected
```

---

## Repository layout

```
.
├── backend/          Express 5 + TypeScript API  →  backend/README.md
├── frontend/         Next.js 16 client           →  frontend/README.md
├── docker/           nginx vhost, mongo init script, TLS bootstrap
├── docker-compose.yml
└── .env.example      every variable the stack needs
```
