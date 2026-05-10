# Candidate Tracker

This repository contains a full-stack Candidate Tracker application split across two folders:

- `back-end` — Fastify API, Prisma, PostgreSQL, shared Zod schemas
- `front-end` — React + Vite UI using TanStack Query

## Setup

### Backend

```bash
cd back-end
npm install
```

Create the API environment file from the example:

```bash
cd back-end/apps/api
copy .env.example .env
```

Start PostgreSQL with Docker Compose:

```bash
cd back-end
docker compose up -d
```

Run Prisma migrations and seed the database:

```bash
cd back-end
npm run db:migrate
npm run db:seed
```

Start the API:

```bash
cd back-end/apps/api
npm run dev
```

### Frontend

```bash
cd front-end/CANDIDATE TRACKER
npm install
copy .env.example .env
npm run dev
```

The frontend expects `VITE_API_URL` to point to the API, for example `http://localhost:3001`.

## Security and stability improvements

- CORS is restricted via environment variable `CORS_ORIGIN`.
- HTTP security headers are enabled with `@fastify/helmet`.
- Request rate limiting is enabled with `@fastify/rate-limit`.
- JSON content type is enforced for mutating requests.
- Global Fastify error handler standardizes validation, Prisma, and internal errors.
- Shared Zod schemas keep backend and frontend types in sync.

## Notes

- `back-end/apps/api/Dockerfile` is included for API containerization.
- `.env` files are intentionally excluded from version control.
- The backend uses soft delete for candidates via `deleted_at` and filters them out of queries.
