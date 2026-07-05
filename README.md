# AI Claims Processing Platform — Frontend

A production-grade **React 19 + TypeScript** single-page application for submitting, tracking, and reviewing insurance claims, backed by an AI-powered risk-analysis pipeline. This is the web client for the AI Claims Processing Platform microservices backend.

<p align="left">
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white">
  <img alt="MUI" src="https://img.shields.io/badge/MUI-9-007FFF?logo=mui&logoColor=white">
  <img alt="Vitest" src="https://img.shields.io/badge/tested_with-Vitest-6E9F18?logo=vitest&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green">
</p>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Authentication & API Integration](#authentication--api-integration)
- [Testing](#testing)
- [Code Quality](#code-quality)
- [Docker & Deployment](#docker--deployment)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Overview

This SPA is the operator- and customer-facing surface of a Spring Cloud microservices platform. Users register and authenticate, submit insurance claims, upload supporting documents, and view AI-generated risk assessments (risk score, fraud indicators, and an officer recommendation) produced asynchronously by the backend's event-driven analysis pipeline.

The frontend talks to a single **API Gateway** (`/api/v1/**`) which fans out to the auth, claim, document, and AI-analysis services. All calls are authenticated with short-lived JWT access tokens and transparently refreshed.

> **Backend:** this repository is the client only. It expects the AI Claims Processing Platform backend (API Gateway, Auth, Claim, AI-Processing, and Notification services) to be reachable — by default at `http://localhost:8080`.

---

## Features

- **Authentication** — register / login with JWT access + refresh tokens, automatic silent token refresh, and route guarding.
- **Dashboard** — live KPIs and charts (claims by status, claims by type, monthly trend, recent activity) derived from real claim data via Recharts.
- **Claims** — paginated, searchable, status-filterable list; full claim detail view with status timeline, documents, and AI analysis; guided claim-creation form.
- **Documents** — drag-and-drop upload (React Dropzone) with client-side type/size validation and per-file progress, plus a cross-claim document library.
- **AI Processing** — per-claim risk-score and recommendation overview with aggregate risk statistics.
- **Role-aware UI** — actions (approve/reject, delete) gated by user role (`ADMIN`, `CLAIM_OFFICER`, `CUSTOMER`).
- **Robust UX** — MUI theming, toast notifications, error boundaries, loading/empty states, and friendly API-error messages surfaced from the backend.

---

## Tech Stack

| Area | Technology |
|------|------------|
| **Framework** | React 19, TypeScript (strict) |
| **Build tool** | Vite 5.4 (`@vitejs/plugin-react`) |
| **UI** | MUI 9 (`@mui/material`, `@mui/icons-material`), Emotion, Lucide React icons |
| **Routing** | React Router 7 (data router, lazy routes) |
| **Server state** | TanStack Query 5, TanStack Table 8 |
| **Forms & validation** | React Hook Form 7, Zod 4 (`@hookform/resolvers`) |
| **HTTP** | Axios 1 (interceptor-based auth + refresh) |
| **Charts** | Recharts 3 |
| **File upload** | React Dropzone 15 |
| **Notifications** | React Toastify 11 |
| **Testing** | Vitest 2, React Testing Library, jsdom, MSW 2 |
| **Quality** | ESLint 9 (flat config), Prettier 3, Husky + lint-staged |
| **Runtime image** | Nginx 1.27 (multi-stage Docker build) |

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser
      SPA["React SPA (Vite build served by Nginx)"]
    end

    SPA -- "JWT / REST /api/v1/**" --> GW["API Gateway :8080"]

    subgraph Backend["AI Claims Processing Platform"]
      GW --> AUTH["Auth Service :8081"]
      GW --> CLAIM["Claim & Document Service :8082"]
      GW --> AI["AI Processing Service :8083"]
    end
```

**Client design principles**

- **Feature-based modules** — each domain (`auth`, `claims`, `dashboard`, `documents`) owns its pages, components, and logic under `src/features/`.
- **Layered data access** — React components → typed **service** modules (`src/services`) → a single configured **Axios instance** (`src/api`) → the gateway.
- **Centralized auth** — `AuthContext` owns session state and localStorage persistence; Axios interceptors attach the bearer token and handle 401 → refresh transparently.
- **Code-split bundles** — Vite `manualChunks` splits `mui`, `charts`, `query`, and `vendor` for smaller initial loads.

---

## Getting Started

### Prerequisites

- **Node.js ≥ 20** and npm (the Docker image builds on `node:20-alpine`).
- The **backend platform running** and reachable (default `http://localhost:8080`). See the backend repo's README for `docker compose up`.

### Install

```bash
npm ci
```

### Configure environment

Create a `.env.local` in the project root (see [Environment Configuration](#environment-configuration)):

```bash
VITE_API_BASE_URL=http://localhost:8080
VITE_AUTH_SERVICE_URL=http://localhost:8081
VITE_ENABLE_MOCK_API=false
VITE_ENABLE_AI_FEATURES=false
```

### Run the dev server

```bash
npm run dev
```

The app starts on **http://localhost:3000**. Vite proxies `/api` to `VITE_API_BASE_URL`, so browser requests avoid CORS during development.

### Production build

```bash
npm run build     # tsc -b && vite build  → outputs to dist/
npm run preview   # serve the production build locally
```

---

## Environment Configuration

All runtime configuration is read from `import.meta.env` and centralized in [`src/config/env.ts`](src/config/env.ts). Only variables prefixed with `VITE_` are exposed to the client bundle.

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:8080` | Base URL of the API Gateway. Also the dev-server proxy target and the Docker build arg. |
| `VITE_API_TIMEOUT` | `30000` | Axios request timeout (ms). |
| `VITE_AUTH_SERVICE_URL` | `http://localhost:8081` | Auth service base URL (reference/config). |
| `VITE_ENABLE_MOCK_API` | `false` | Toggle MSW mock handlers (see `src/mocks`). |
| `VITE_ENABLE_AI_FEATURES` | `false` | Feature flag for AI-specific UI. |
| `VITE_APP_NAME` | `AI Claims Processing Platform` | Display name. |
| `VITE_APP_VERSION` | `1.0.0` | Display version. |

> **Note:** Vite inlines env values at **build time**. For containerized deployments, pass `VITE_API_BASE_URL` as a Docker build arg (see [Docker & Deployment](#docker--deployment)). Never put secrets in `VITE_*` variables — they ship to the browser.

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the Vite dev server on port 3000 (HMR). |
| `npm run build` | Type-check (`tsc -b`) then produce an optimized production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Lint all `.ts`/`.tsx` files with ESLint. |
| `npm run lint:fix` | Lint and auto-fix. |
| `npm run format` | Format `src` with Prettier. |
| `npm run format:check` | Verify formatting without writing. |
| `npm run test` | Run Vitest in watch mode. |
| `npm run test:run` | Run the test suite once (CI mode). |
| `npm run test:ui` | Run Vitest with the interactive UI. |
| `npm run test:coverage` | Run tests and generate a V8 coverage report. |

---

## Project Structure

```
src/
├── api/            # Axios instance (interceptors) + endpoint definitions
├── app/            # Root App component & providers
├── components/
│   ├── charts/     # Reusable chart widgets (StatCard, …)
│   ├── common/     # DataTable, EmptyState, ErrorBoundary, LoadingSpinner,
│   │               #   PageHeader, SearchBar, StatusBadge, UploadZone, …
│   └── layout/     # Header, Sidebar, Footer
├── config/         # Typed env accessor (env.ts)
├── constants/      # Routes, query keys, enums, label maps
├── context/        # AuthContext (session + localStorage)
├── features/
│   ├── auth/       # Login & Register pages (+ tests)
│   ├── claims/     # List, detail, create pages + claim components
│   ├── dashboard/  # Dashboard page (charts & KPIs)
│   └── documents/  # Documents list & upload pages
├── hooks/          # Shared React hooks
├── layouts/        # AppLayout (authenticated shell) & AuthLayout
├── mocks/          # MSW handlers for local/offline development
├── pages/          # Standalone pages (AI Processing, Notifications,
│                   #   Profile, Settings, Admin, NotFound)
├── routes/         # Router config + ProtectedRoute guard
├── services/       # Typed API services (auth, claims, documents)
├── test/           # Test setup (RTL, MSW server)
├── theme/          # MUI theme (palette, typography, shape)
├── types/          # Shared domain & API TypeScript types
└── utils/          # Formatting helpers, API-error extraction
```

**Path aliases** (configured in `vite.config.ts` and `tsconfig`):
`@` → `src`, plus `@api`, `@components`, `@config`, `@constants`, `@context`, `@features`, `@hooks`, `@layouts`, `@pages`, `@routes`, `@services`, `@theme`, `@types`, `@utils`, `@assets`.

```ts
import { claimsService } from '@services/claims.service';
import { ROUTES } from '@constants/index';
```

---

## Authentication & API Integration

- **Endpoints** are declared in [`src/api/endpoints.ts`](src/api/endpoints.ts) under `/api/v1/**`: `auth`, `claims`, `documents`, `ai-analysis`.
- **Axios instance** ([`src/api/axiosInstance.ts`](src/api/axiosInstance.ts)):
  - A **request interceptor** attaches `Authorization: Bearer <accessToken>` from localStorage.
  - A **response interceptor** catches `401`, performs a single in-flight token refresh, **queues** concurrent failed requests, replays them with the new token, and redirects to `/login` if refresh fails.
- **Session** is owned by `AuthContext` ([`src/context/AuthContext.tsx`](src/context/AuthContext.tsx)) and persisted to localStorage; it hydrates the user profile on load and exposes `login`, `register`, `logout`, and `updateUser`.
- **Route protection** — `ProtectedRoute` ([`src/routes/ProtectedRoute.tsx`](src/routes/ProtectedRoute.tsx)) gates authenticated routes and shows a spinner while the session rehydrates.

---

## Testing

- **Runner:** Vitest 2 (jsdom environment) with React Testing Library and `@testing-library/jest-dom`.
- **Network mocking:** MSW 2 intercepts HTTP in tests (and, optionally, in the browser via `VITE_ENABLE_MOCK_API=true`). Handlers live in `src/mocks`; the test server is wired in `src/test`.

```bash
npm run test          # watch mode
npm run test:run      # single run (CI)
npm run test:coverage # coverage report (V8)
```

---

## Code Quality

- **ESLint 9** flat config (`eslint.config.js`) with the TypeScript, React, React Hooks, import, and Prettier plugins.
- **Prettier 3** for formatting; `eslint-config-prettier` disables conflicting rules.
- **Husky + lint-staged** run `eslint --fix` and `prettier --write` on staged files at commit time (`prepare` installs the Git hooks).

---

## Docker & Deployment

The app builds to static assets and is served by **Nginx**, which also reverse-proxies `/api` to the gateway and provides SPA history fallback, gzip, long-lived asset caching, and security headers.

### Build & run the container

```bash
# Build (bake in the gateway URL the browser should call)
docker build -t ai-claims-frontend \
  --build-arg VITE_API_BASE_URL=http://localhost:8080 .

docker run -p 3000:80 ai-claims-frontend
```

### With Compose (joins the platform network)

```bash
# The backend stack must have created the external `claims-network`
docker compose up -d
```

The provided [`docker-compose.yml`](docker-compose.yml) publishes the container on `${FRONTEND_PORT:-3000}:80`, attaches to the external `claims-network`, and includes an Nginx `/health` healthcheck. Inside that network the client's `/api` calls are proxied to `http://api-gateway:8080` (see [`nginx.conf`](nginx.conf)).

**Nginx highlights** (`nginx.conf`):
- `GET /health` → `200 healthy` (container healthcheck).
- `location /api/` → `proxy_pass http://api-gateway:8080`.
- `location /` → `try_files … /index.html` (SPA routing).
- Immutable 1-year caching for hashed static assets; gzip; `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, etc.

---

## Troubleshooting

| Symptom | Likely cause / fix |
|---------|--------------------|
| **Network Error / 401 loops on login** | Backend gateway not reachable at `VITE_API_BASE_URL`, or auth service down. Confirm `http://localhost:8080/actuator/health`. |
| **CORS errors in dev** | Use the dev server (it proxies `/api`); don't point the browser directly at a different origin. |
| **Requests hit the wrong API in Docker** | `VITE_API_BASE_URL` is inlined at **build** time — rebuild the image with the correct `--build-arg`. |
| **`claims-network` not found** on `docker compose up` | Start the backend stack first (it creates the external network), or create it: `docker network create claims-network`. |
| **Blank page after deploy** | Ensure Nginx SPA fallback is present (it is in `nginx.conf`) so deep links resolve to `index.html`. |

---

## License

Released under the **MIT License**.

**Author:** Jiteen Mohanty
