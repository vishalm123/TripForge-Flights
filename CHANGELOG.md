# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Repository skeleton, `.env.example`, dev Docker Compose (Postgres 17 on port 5433, dbmate).
- Migration `20261121000001_create_flights_schema`: airports, airlines, flights, bookings, booking_passengers, with constraints that prevent negative inventory.
- Deterministic synthetic data generator (`db/seed/generate.py`) and invariant checks (`db/seed/validate.sql`).
- OpenAPI 3.1 contract for `/health`, `/api/flights`, `/api/flights/{id}`, `/api/bookings`, `/api/bookings/{id}`.
- Fastify + TypeScript API skeleton (`api/`): validated env config, `pg` pool with connection and statement timeouts, `GET /health` (200 / 503), JSON request logging, graceful shutdown on SIGINT/SIGTERM.
- `GET /api/flights` search: query validation, parameterised SQL in a repository layer, UTC date filter (PR #2).
- Unified error responses `{error:{code,message,details?}}`; generic 500s that never leak internals (PRs #3, #4).
- Flight search sorting (`price`/`departure`), `include_full` and `max_price` filters, and a real `pagination.total` from a parallel count query.
- `GET /api/flights/{flight_id}`: flight details by ID (404 when missing; shows sold-out flights).
- Simulated bookings: `POST /api/bookings` (atomic seat update in one transaction; 201 + Location, 404, 409 SOLD_OUT) and `GET /api/bookings/{booking_id}`. Verified no overbooking under 20 concurrent requests.
- API tests (Vitest + `app.inject`) against a separate test database with hand-made fixtures: search, details, bookings (incl. a 20-request race test for 5 seats) and health; "Running tests" section in the README.
- Multi-stage API `Dockerfile` (Node 22 Alpine, pinned tag): compiles with `tsconfig.build.json`, ships only `dist/` and production dependencies, runs as the non-root `node` user with an exec-form `CMD` so SIGTERM reaches the server. Added `api/.dockerignore`.
- `npm run build` now uses `tsconfig.build.json` and outputs `dist/server.js` (tests are no longer compiled), which fixes `npm start`.
- GitHub Actions CI (`.github/workflows/ci.yml`) on every PR and push to `main`: Postgres service, dbmate migrations, `npm ci`, typecheck, tests, OpenAPI lint, Docker image build, and a container smoke test that calls `/health` (PR #9).
- React website (`web/`, Vite + React 19 + TypeScript): flight search (route, date, sort), results list with low-seat and sold-out labels, flight details, booking form for 1–9 passengers, and booking confirmation. Typed API client with `ApiRequestError`, user-facing messages for every API error code, loading/empty/error states, and a guard against double-submitted bookings. The Vite dev server proxies `/api` to the API (PR #10).
- Optional `WEB_DIR` setting: when set, the API serves the built website with `@fastify/static` from the same origin (no CORS needed); startup fails if the folder doesn't exist.

### Changed
- One Docker image for the API and the website: a 3-stage `Dockerfile` at the repo root (`api-build` and `web-build` run in parallel, `runtime` serves both with `WEB_DIR=/app/public`). The build context is now the repo root with a root `.dockerignore`; removed `api/Dockerfile` and `api/.dockerignore`.
- CI: new parallel `web` job (`npm ci`, lint, type-check + build). The smoke test now also checks that `GET /` returns the website.
