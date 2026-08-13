# Doctor Tracker — Backend

Express 5 + TypeScript + MongoDB (Mongoose) REST API for the Doctor Tracker admin portal.

**This file is how to run it locally, without Docker.**   Docker/production is in the [root README](../README.md).

---

## Prerequisites

- **Node.js 20+**
- **MongoDB 7** running locally, or a MongoDB Atlas connection string

Check MongoDB is up:

```powershell
Get-Service MongoDB ; Start-Service MongoDB     # Windows (installed as a service)
```

```bash
brew services start mongodb-community           # macOS
sudo systemctl start mongod                     # Linux
```

Using Atlas instead? Nothing to start — paste the connection string into `MONGODB_URI` and allow
your IP in the Atlas network access list.

---

## Run it

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`. Generate a real `JWT_SECRET` — the app refuses to boot on anything under 32 characters:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then create the admin and start the server:

```bash
npm run seed:admin      # idempotent — safe to re-run
npm run dev             # http://localhost:5000/api
```

Confirm it's alive: `curl http://localhost:5000/api/health` → `"status":"ok"`,
`"database":"connected"`. A `503` with `"database":"disconnected"` means MongoDB isn't reachable or
the URI is wrong.

Want data to look at? `npm run seed:demo` loads a demo roster of doctors and patients.

There is **no signup endpoint** — the spec doesn't call for one, so the first admin is created by
the seed script from your `.env` values. Log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

---

## Environment

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | no | `development` (default), `production`, `test` |
| `PORT` | no | Defaults to `5000` |
| `MONGODB_URI` | **yes** | e.g. `mongodb://127.0.0.1:27017/doctor-tracker` |
| `JWT_SECRET` | **yes** | Signing secret, **minimum 32 characters** |
| `JWT_EXPIRES_IN` | no | Token lifetime. Defaults to `7d` |
| `CLIENT_URL` | **yes** | Frontend origin for CORS — `http://localhost:3000`. Cannot be `*`, since credentials are sent |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | seed only | Used by `seed:admin`; the API boots without them |
| `DISABLE_RATE_LIMIT` | no | `true` lifts the login limit while testing. Ignored in production |

The environment is validated at boot, so a missing or malformed value stops the process with a
message naming the exact variable instead of failing later somewhere unrelated.

---

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Watch-mode dev server (tsx) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build |
| `npm run seed:admin` | Create the initial admin from `.env` |
| `npm run seed:admin:prod` | Same, against the compiled build |
| `npm run seed:demo` | Load demo doctors and patients |
| `npm run typecheck` | `tsc --noEmit` |

---

## Structure

```text
src/
├── config/          env parsing + validation, database connection
├── controllers/     HTTP layer — read request, call service, send response
├── middleware/      auth, validation, rate limiting, 404, error handler
├── models/          Mongoose schemas and indexes
├── routes/          route definitions and guard wiring
├── scripts/         seedAdmin, seedDemo
├── services/        business logic and database queries
├── types/           shared types, Express request augmentation
├── utils/           ApiError, response envelope, asyncHandler, jwt, cookie
├── validators/      Zod request schemas
├── app.ts           Express app assembly
└── server.ts        boot, listen, graceful shutdown
```

Controllers never query the database and services never touch `req`/`res`.

---

## Endpoints at a glance

Base path `/api`. Everything except `/health` and `/auth/login` requires an admin session.

| Method | Endpoint |
|---|---|
| `GET` | `/health` |
| `POST` `GET` `POST` | `/auth/login` (rate limited), `/auth/me`, `/auth/logout` |
| `GET` `POST` | `/doctors` |
| `GET` `PATCH` `DELETE` | `/doctors/:id` |
| `GET` `POST` | `/doctors/:id/patients` |
| `DELETE` | `/doctors/:id/patients/:patientId` |
| `GET` | `/patients` |
| `GET` `PATCH` `DELETE` | `/patients/:id` |
| `GET` | `/dashboard/stats` |

Patients are created under a doctor, never standalone — a patient cannot exist without one. List
endpoints take `page`, `limit`, `search`, `sortBy`, `sortOrder`, a `createdAt` range and
resource-specific filters. Full parameter tables in [docs/backend.md](docs/backend.md).

---

## Local gotchas

| Symptom | Cause |
|---|---|
| Boot fails naming a variable | `.env` incomplete — the message says which key |
| `/api/health` returns `503` | MongoDB not running, or wrong `MONGODB_URI` |
| Login works in curl but the frontend bounces to `/login` | `CLIENT_URL` doesn't match the browser's origin exactly |
| `429 Too many attempts` | 5 failed logins per IP per 15 min. Set `DISABLE_RATE_LIMIT=true`, or restart the server to clear the in-memory counter |
| Frontend requests hit `undefined/...` | The frontend's `NEXT_PUBLIC_API_BASE_URL` is missing — it must include `/api` |
