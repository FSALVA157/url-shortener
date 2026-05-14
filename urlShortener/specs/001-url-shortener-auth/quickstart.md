# Quickstart: Local Development Setup

**Feature**: URL Shortener with User Authentication | **Date**: 2026-05-04

## Prerequisites

- Node.js 20 LTS
- Docker + Docker Compose
- `pnpm` (or `npm`)

---

## 1. Clone and Install

```bash
git clone <repo-url>
cd url-shortener

# Install backend dependencies
cd apps/api
npm install

# Install frontend dependencies
cd ../web
npm install
```

---

## 2. Start PostgreSQL

```bash
# From repo root — runs PostgreSQL on localhost:5432
docker run --name urlshortener-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=urlshortener \
  -p 5432:5432 \
  -d postgres:16
```

---

## 3. Configure the API

```bash
# apps/api/.env (create this file)
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=urlshortener

JWT_SECRET=replace-with-a-strong-random-secret-at-least-32-chars
JWT_EXPIRES_IN=24h

BASE_SHORT_URL=http://localhost:3000

NODE_ENV=development
PORT=3000
```

---

## 4. Run Migrations

```bash
cd apps/api
npm run migration:run
```

---

## 5. Start the API

```bash
cd apps/api
npm run start:dev       # watch mode
# API available at http://localhost:3000
```

---

## 6. Configure and Start the Frontend

```bash
# apps/web/.env (create this file)
VITE_API_BASE_URL=http://localhost:3000
```

```bash
cd apps/web
npm run dev
# Frontend available at http://localhost:5173
```

---

## 7. Seed an Admin User (optional)

After the API is running, connect to the database and update a registered user's role:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## Common Commands

| Command | Location | Description |
|---------|----------|-------------|
| `npm run start:dev` | `apps/api` | Start API in watch mode |
| `npm run test` | `apps/api` | Run all backend tests (unit + integration) |
| `npm run test:contract` | `apps/api` | Run contract tests only |
| `npm run migration:generate -- --name <name>` | `apps/api` | Generate a new migration |
| `npm run migration:run` | `apps/api` | Apply pending migrations |
| `npm run dev` | `apps/web` | Start frontend dev server |
| `npm run build` | `apps/web` | Build for production |

---

## Production Deployment (via Coolify)

Both `apps/api` and `apps/web` have their own `Dockerfile`. Coolify detects them via Nixpacks or the provided Dockerfile. Set environment variables through Coolify's environment panel — never commit secrets to the repository.

- **API URL**: `https://s-api.fsalva157.dev`
- **Frontend URL**: `https://s.fsalva157.dev`
- The API's `BASE_SHORT_URL` must be set to `https://s.fsalva157.dev` in production.
