# Doctor Tracker — Backend

RESTful API for the Doctor Tracker admin portal. Node.js + Express 5 + TypeScript (strict) + MongoDB via Mongoose.

Authentication is complete. The doctor, patient, and dashboard modules are wired end to end — routes, controllers, services, auth guards, validation, and error handling — with their service functions left as typed stubs returning `501 Not Implemented`.

Schema and indexing rationale live in [DATABASE.md](docs/DATABASE.md).

---

## Getting started

### Prerequisites

- Node.js 20 or later
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Install dependencies

```bash
cd apps/backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Then edit `.env`. Generate a real `JWT_SECRET` — it must be at least 32 characters:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | no | `development` (default), `production`, or `test` |
| `PORT` | no | API port. Defaults to `5000` |
| `MONGODB_URI` | **yes** | Connection string, e.g. `mongodb://127.0.0.1:27017/doctor-tracker` |
| `JWT_SECRET` | **yes** | Signing secret, minimum 32 characters |
| `JWT_EXPIRES_IN` | no | Token lifetime. Defaults to `7d` |
| `CLIENT_URL` | **yes** | Next.js client origin for CORS. Cannot be `*` — credentials are sent |
| `ADMIN_NAME` | seed only | Name for the seeded admin |
| `ADMIN_EMAIL` | seed only | Email for the seeded admin |
| `ADMIN_PASSWORD` | seed only | Password for the seeded admin, minimum 8 characters |

The environment is validated at boot. Anything missing or malformed stops the process with a message naming the variable, rather than failing later somewhere unrelated.

`ADMIN_*` are read only by the seed script, so the API boots without them.

### 3. Start MongoDB

**Local (Windows)** — installed as a service, so it is usually already running:

```powershell
Get-Service MongoDB        # check
Start-Service MongoDB      # start if stopped
```

**Local (macOS/Linux)**:

```bash
brew services start mongodb-community    # macOS
sudo systemctl start mongod              # Linux
```

**Atlas** — no local step. Paste the connection string into `MONGODB_URI` and allow your IP in the Atlas network access list.

### 4. Seed the admin account

There is no signup endpoint — the spec does not call for one — so the first admin is created by script:

```bash
npm run seed:admin
```

Idempotent: run it again and it reports the existing account instead of overwriting it. The password is hashed by the model's pre-save hook, so it is never written in plaintext.

### 5. Run the server

```bash
npm run dev     # watch mode via tsx
```

API at `http://localhost:5000/api`. Check it with `GET /api/health`.

### Production

```bash
npm run build          # tsc → dist/
npm start              # node dist/server.js
npm run seed:admin:prod
```

---

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Watch-mode dev server |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build |
| `npm run seed:admin` | Create the initial admin from `.env` |
| `npm run seed:admin:prod` | Same, against the compiled build |
| `npm run typecheck` | Typecheck without emitting |

---

## Project structure

```text
src/
├── config/          env parsing + validation, database connection
├── controllers/     HTTP layer — read request, call service, send response
├── middleware/      auth, validation, rate limiting, 404, centralized error handler
├── models/          Mongoose schemas and indexes
├── routes/          route definitions and guard wiring
├── scripts/         seedAdmin
├── services/        business logic and database queries
├── types/           shared types, Express request augmentation
├── utils/           ApiError, response envelope, asyncHandler, jwt, cookie
├── validators/      Zod request schemas
├── app.ts           Express app assembly
└── server.ts        boot, listen, graceful shutdown
```

Controllers never query the database and services never touch `req`/`res`, so business logic stays testable without an HTTP layer around it.

---

## API

Base path: `/api`

### Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | public | Liveness and database connectivity |

Public and unauthenticated, because a platform health check runs before any session exists. It exposes nothing beyond liveness:

```json
{
  "success": true,
  "message": "API is healthy",
  "data": { "status": "ok", "uptime": 47, "timestamp": "…", "database": "connected" }
}
```

It returns **`503`** with `"status": "degraded"` when Mongo is unreachable. A process that is listening but cannot reach the database is not healthy, and reporting `200` there would let a load balancer keep routing traffic to an instance that can only fail.

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | public | Verify credentials, set the auth cookie. **Rate limited** |
| `GET` | `/api/auth/me` | session | Current user |
| `POST` | `/api/auth/logout` | session | Clear the auth cookie |

### Doctors — `authenticate` → `requireAdmin`

| Method | Endpoint |
|---|---|
| `GET` | `/api/doctors` |
| `POST` | `/api/doctors` |
| `GET` | `/api/doctors/:id` |
| `PATCH` | `/api/doctors/:id` |
| `DELETE` | `/api/doctors/:id` |
| `GET` | `/api/doctors/:id/patients` |
| `POST` | `/api/doctors/:id/patients` |
| `DELETE` | `/api/doctors/:id/patients/:patientId` |

### Patients — `authenticate` → `requireAdmin`

| Method | Endpoint |
|---|---|
| `GET` | `/api/patients` |
| `GET` | `/api/patients/:id` |
| `PATCH` | `/api/patients/:id` |
| `DELETE` | `/api/patients/:id` |

Patient creation is absent by design: a patient cannot exist without a doctor, so it lives at `POST /api/doctors/:id/patients` where the owning doctor is part of the route rather than an optional body field.

### Dashboard — `authenticate` → `requireAdmin`

| Method | Endpoint |
|---|---|
| `GET` | `/api/dashboard/stats` |

---

## Response format

Every response uses one envelope, so the client can rely on the same shape everywhere.

**Success**

```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": { "user": { "id": "...", "name": "Admin", "email": "admin@...", "role": "admin" } }
}
```

**Paginated list** — adds `meta`:

```json
{
  "success": true,
  "message": "Doctors retrieved",
  "data": [],
  "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 }
}
```

**Error**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Enter a valid email address" }]
}
```

`errors` is present only for field-level failures. A `stack` field is added outside production for debugging.

### Status codes

| Code | Meaning |
|---|---|
| `400` | Malformed request — bad JSON, invalid ObjectId |
| `401` | Missing, invalid, or expired session |
| `403` | Authenticated but not an admin |
| `404` | Route or resource not found |
| `409` | Unique constraint violation |
| `422` | Request body/query failed validation |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error — message and stack are logged, never returned |
| `501` | Endpoint scaffolded but not yet implemented |
| `503` | Health check only — the API is up but the database is unreachable |

---

## Authentication

Login verifies the password with bcrypt, confirms the account is an admin, and issues a JWT.

**The token is never in the response body.** It is set as an HTTP-only cookie (`dt_token`), which client-side JavaScript cannot read — so an XSS bug cannot steal the session. The client sends it automatically with `credentials: 'include'`; there is no token for the frontend to store or manage.

Cookie attributes adapt to the environment. Locally, `SameSite=Lax` with `Secure` off, since localhost is plain HTTP. In production the client and API sit on different sites, so it becomes `SameSite=None` with `Secure` on — the only combination browsers accept for cross-site credentialed requests. `app.set('trust proxy', 1)` is enabled in production so Express sees the original HTTPS protocol behind the host's proxy.

`POST /api/auth/logout` exists because of that cookie choice rather than the spec: an HTTP-only cookie cannot be deleted by the client, so ending a session has to be a server round trip.

Two further details:

- **Login failures are indistinguishable.** Unknown email, wrong password, and non-admin account all return the same `401 Invalid email or password`. Distinguishing them would let an attacker enumerate which addresses have accounts.
- **The user is re-read from the database on every request** rather than trusted from the token claims, so a deleted or demoted account loses access immediately instead of at token expiry.

Passwords are hashed with bcrypt at 12 rounds in a pre-save hook, and the `password` field carries `select: false` — it is never loaded unless explicitly re-selected during login, so it cannot leak through a forgotten projection.

---

## Rate limiting

`POST /api/auth/login` allows **5 failed attempts per IP per 15 minutes**. It is the only unauthenticated write endpoint in the API, which makes it the only credential-stuffing target.

Three details worth knowing:

- **Only failures count.** `skipSuccessfulRequests` means an admin logging in repeatedly during normal use never runs the budget down — a successful login refunds its slot.
- **Limiting runs before validation**, so a flood of malformed bodies is throttled just as hard as a flood of well-formed guesses. Once the limit trips, even correct credentials get `429` until the window resets.
- **Only `/login` is limited.** `/me` and `/logout` are session-guarded, and the client polls `/me` on load and navigation — limiting those would throttle normal use without closing any attack surface.

The limit is keyed on IP, so it throttles a network source rather than an account. An attacker cannot lock a known admin out of their own account by deliberately failing against it from somewhere else.

Responses use the standard error envelope rather than the library's default plain-string body:

```json
{ "success": false, "message": "Too many attempts. Please try again later." }
```

Standard `RateLimit-Policy` and `RateLimit` headers (draft-7) are returned on every login request, so the client can surface remaining attempts.

Because limiting is by IP, `app.set('trust proxy', 1)` in production is what makes it work at all — without it every request behind the host's proxy shares one apparent IP and a single user would exhaust the limit for everybody.

The counter is in-process memory. That is correct for a single instance; running more than one would need a shared store (Redis) so the limit is not silently multiplied by the instance count.

To disable it while testing locally, set `DISABLE_RATE_LIMIT=true` in `.env`. It has no effect in production — the guard checks `NODE_ENV` first.

---

## Error handling

One middleware turns every thrown error into a response. `ApiError` covers deliberate failures; Mongoose `ValidationError`, `CastError`, and duplicate-key (11000) errors, plus `ZodError` and malformed-JSON `SyntaxError`, are each translated to the right status and field errors.

Anything else is an unexpected `500`: it is logged with its stack on the server and returned to the client as a bare `Internal server error`, so internal details never leak.

Async handlers are wrapped in `asyncHandler`, so a rejected promise reaches this middleware instead of hanging the request.

---

## Validation

Requests are validated with Zod before the controller runs, so controllers only ever see well-formed, coerced input. Parsed output lands on `req.validated`; `req.body` is also replaced with its parsed form.

`req.query` is not reassigned — Express 5 exposes it as a getter and writing to it throws. Validated query params are read from `req.validated.query` via the typed `validated()` helper.

Pagination `limit` is capped at 100 so a client cannot request an unbounded page and force a full-collection read.

---

## Verified behaviour

Exercised against a live MongoDB instance:

| Check | Result |
|---|---|
| `GET /api/health` | `200`, reports `database: "connected"` |
| Protected route without cookie | `401` |
| Wrong password / unknown email | `401`, identical message both times |
| Invalid login payload | `422` with per-field errors |
| Malformed JSON body | `400` |
| Valid login | `200`, HttpOnly cookie set, no password or token in the body |
| Email case-insensitivity | `ADMIN@…` logs in as `admin@…` |
| `GET /api/auth/me` with cookie | `200` |
| Protected routes with cookie | `501` — guards passed, service stub reached |
| Unknown route | `404` |
| Logout, then `/api/auth/me` | `200`, then `401` |
| 8 consecutive successful logins | All `200` — success does not consume the rate-limit budget |
| 5 failed logins, then a 6th | `401` ×5, then `429` |
| Correct password after the limit trips | `429` |
| Malformed body after the limit trips | `429`, not `422` — limiting precedes validation |
| 10 unauthenticated `/auth/me` calls | `401` ×10, never `429` — `/me` is not limited |
| `429` body | Standard error envelope, plus draft-7 `RateLimit` headers |
| Seed run twice | Second run reports the existing account, no duplicate |
| Indexes created | Match [DATABASE.md](docs/DATABASE.md) exactly — no duplicates, nothing extra |
| `tsc --noEmit` and `npm run build` | Clean |
