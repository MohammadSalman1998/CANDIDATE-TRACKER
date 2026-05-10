# Candidate Tracker Frontend

React (Vite) UI for the Candidate Tracker take-home.

## Features

- Dashboard with server-aggregated metrics + status chart
- Candidates: list (search + pagination), detail (includes applications), create/edit, soft delete with confirmation
- Applications: list (cross-entity search + status/date filters + pagination), create/edit, delete with confirmation
- React Query for server state + cache invalidation after mutations

## Setup

1. Install dependencies:

```bash
cd "d:\CANDIDATE TRACKER\the project\front-end\CANDIDATE TRACKER"
npm install
```

2. Create an env file:

```bash
copy .env.example .env
```

3. Start dev server:

```bash
npm run dev
```

The frontend expects the API at `VITE_API_URL` (default: `http://localhost:3001`).

