# Candidate Tracker Backend

This backend implements the Candidate Tracker API using Fastify, Prisma, and Zod.

## What is included

- Full CRUD routes for `candidates` and `applications`
- Cross-entity search for applications using candidate fields and application fields
- Dashboard aggregation endpoint with metrics computed by the database
- Soft delete support for candidates via `deleted_at`
- Shared Zod schemas in `packages/shared`
- Vitest route tests using Fastify `inject()` (Prisma is mocked; no DB required for tests)

## Tech Notes

- Shared schemas live in `packages/shared` and are imported by the API.
- All timestamps in API responses are serialized as ISO datetime strings (JSON-friendly) to match the shared Zod schemas.
- Security improvements include CORS origin restriction, HTTP security headers with `@fastify/helmet`, request rate limiting, and JSON content-type enforcement for mutating endpoints.

## How to run

1. Install dependencies from the backend root:

```bash
cd "d:\CANDIDATE TRACKER\the project\back-end"
npm install
```

2. If you want to run PostgreSQL locally with Docker, start the database container from the backend root:

```bash
cd "d:\CANDIDATE TRACKER\the project\back-end"
docker compose up -d
```

3. Create an API environment file (not committed) and set a valid `DATABASE_URL`:

```bash
cd apps/api
copy .env.example .env
```

4. Run migrations and seed data:

```bash
cd apps/api
npm run db:migrate
npm run db:seed
```

5. Start the API:

```bash
cd apps/api
npm run dev
```

## Available scripts

From `back-end`:

- `npm run dev` (starts API workspace)
- `npm run test` (runs tests in workspaces)
- `npm run db:migrate` (runs Prisma migration in API workspace)
- `npm run db:seed` (runs Prisma seed in API workspace)

## Run tests

From `back-end`:

```bash
npm run test
```

## Notes

- The API uses shared Zod schemas from `packages/shared` to keep validation and types consistent across routes.
- The dashboard endpoint returns aggregated metrics from the database, not client-side derived values.
- `apps/api/.env` is required only for running migrations/seed and for starting the API against a real database.

## API endpoints

- `GET /api/dashboard`
- `GET /api/candidates` (pagination + search, excludes soft-deleted)
- `POST /api/candidates`
- `GET /api/candidates/:id` (includes `applications`)
- `PUT /api/candidates/:id` and `PATCH /api/candidates/:id`
- `DELETE /api/candidates/:id` (soft delete, returns 204)
- `GET /api/applications` (pagination + status/date filters + cross-entity search)
- `POST /api/applications`
- `GET /api/applications/:id` (includes parent candidate summary)
- `PUT /api/applications/:id` and `PATCH /api/applications/:id`
- `DELETE /api/applications/:id` (hard delete, returns 204)

## Current status

- Backend implementation covers the take-home requirements (CRUD, dashboard metrics, cross-entity search, soft delete for candidates).
- Tests run without a database connection (Prisma is mocked).
