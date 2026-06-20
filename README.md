# SimpleInvoice

A small invoicing web app built for the 101 Digital Web Engineer assessment.
It authenticates against the 101 Digital identity server, lists/searches/filters
invoices, and creates single-line-item invoices — with **all credentials and
tokens handled server-side** via a Backend-for-Frontend (BFF) layer.

## Highlights

- **Next.js App Router + TypeScript**, fully responsive (Antd).
- **BFF / proxy pattern** — the browser only ever talks to our own `/api/*`
  routes. The OAuth2 token exchange, the `client_secret`, and the access/org
  tokens never reach the client.
- **Encrypted httpOnly session** (iron-session) — tokens are stored in an
  encrypted `httpOnly`, `SameSite`, `Secure`-in-prod cookie, not localStorage.
- **Transparent token refresh** — when the upstream access token expires, the
  BFF uses the (server-only) refresh token to silently obtain a new one and
  retries the call, so the user stays signed in.
- **Invoice detail view** — a per-row "View" action opens a modal with the full
  invoice (line items, totals, tax/discount, bank account), fetched on demand.
- **Typed API client** generated from a hand-authored OpenAPI spec via
  `swagger-typescript-api`.
- **Zod** schemas validate every form on the client *and* re-validate on the
  server.
- Unit tests (Jest + Testing Library) for the core validation/mapping logic and
  the login form.

## Architecture

```
Browser (React / Antd)                 ← no tokens, no secrets
   │  fetch /api/*  (encrypted httpOnly cookie)
   ▼
Next.js BFF (Route Handlers)           ← secrets live here only
   ├─ POST /api/auth/login    → OAuth2 token exchange + /users/me, sets cookie
   ├─ POST /api/auth/logout   → destroys session
   ├─ GET  /api/auth/me       → current user (no tokens)
   └─ /api/invoices  GET|POST → Zod-validated proxy to invoice-service
   │  reads CLIENT_SECRET from server-only env
   ▼
101 Digital APIs (oauth2 · membership-service · invoice-service)
```

State management split:

- **React Query** owns server state (invoice list, mutations, caching,
  `keepPreviousData` for smooth pagination).
- **Zustand** owns client UI state (the safe user profile, list filters).

## Tech stack

| Concern              | Choice                              |
| -------------------- | ----------------------------------- |
| Framework            | Next.js 16 (App Router) + TS        |
| UI                   | Ant Design 6                        |
| Server state         | @tanstack/react-query               |
| Client state         | Zustand                             |
| HTTP (client→BFF)    | Axios                               |
| HTTP (BFF→upstream)  | Axios                               |
| API types            | swagger-typescript-api (OpenAPI)    |
| Validation           | Zod (shared client + server)        |
| Session              | iron-session (encrypted cookie)     |
| Tests                | Jest + React Testing Library        |

## Project structure

```
openapi/simpleinvoice.json          OpenAPI spec (source of generated types)
src/
  app/
    api/                            BFF route handlers (server only)
      auth/{login,logout,me}/route.ts
      invoices/route.ts
    login/page.tsx                  Login screen
    (dashboard)/                    Auth-guarded group (server-side guard)
      layout.tsx
      invoices/page.tsx             Default landing screen: list
      invoices/new/page.tsx         Create invoice
    layout.tsx, providers.tsx
  components/AppShell.tsx           App chrome (header, nav, logout)
  features/
    auth/        {api,hooks,store}
    invoices/    {api,hooks,store, components/*}
  lib/
    server/      env.ts · session.ts · client101.ts   (server only)
    client/      axios.ts · zodForm.ts
    schemas/     auth.ts · invoice.ts  (Zod, + tests)
    api/generated/                  swagger-typescript-api output
```

## Getting started

Requirements: Node 18.18+ (developed on Node 21).

```bash
npm install
cp .env.example .env.local      # then fill in the values (see below)
npm run gen:api                 # generate API types from the OpenAPI spec
npm run dev                     # http://localhost:3000
```

### Environment variables (`.env.local`, server-only)

None of these are prefixed with `NEXT_PUBLIC_`, so they are **never** bundled
into the browser.

| Variable           | Description                                            |
| ------------------ | ------------------------------------------------------ |
| `AUTH_BASE_URL`    | Identity server base URL                               |
| `API_BASE_URL`     | API gateway base URL                                   |
| `OAUTH_TENANT`     | Tenant in the token path (`101digital.core`)           |
| `CLIENT_ID`        | OAuth2 client id (secret)                              |
| `CLIENT_SECRET`    | OAuth2 client secret (secret)                          |
| `SESSION_PASSWORD` | ≥32-char key for cookie encryption (`openssl rand -base64 32`) |

Sandbox login credentials (entered in the UI, not stored in env):
`94756921275` / `Password@12345`.

## Scripts

| Script             | Purpose                                  |
| ------------------ | ---------------------------------------- |
| `npm run dev`      | Dev server                               |
| `npm run build`    | Production build                         |
| `npm run gen:api`  | Regenerate types from `openapi/*.json`   |
| `npm test`         | Run unit tests                           |
| `npm run lint`     | ESLint                                   |

## How the security requirements are met

| Requirement (Appendix 2.3)        | Implementation                                            |
| --------------------------------- | --------------------------------------------------------- |
| Server-side token exchange        | `POST /api/auth/login` → `src/lib/server/client101.ts`    |
| Secrets out of the browser bundle | `src/lib/server/env.ts` imports `server-only`; no `NEXT_PUBLIC_` |
| Secure token storage              | iron-session encrypted `httpOnly` cookie (`session.ts`)   |
| BFF / proxy pattern               | All upstream calls go through `src/app/api/*`             |
| Secrets hygiene                   | `.env.local` git-ignored; `.env.example` committed        |
| Server-side validation + headers  | Zod re-validation in route handlers; headers in `next.config.ts` |

## Assumptions & notes

- The provided material is a Postman collection + PDF, **not** an OpenAPI file.
  I authored `openapi/simpleinvoice.json` from them so types can be generated
  with `swagger-typescript-api` (the assessment asked for that tool). The
  generated client is used for **types**; the actual HTTP layer is our own Axios
  setup so all traffic flows through the BFF.
- The invoice **list response shape** is not documented in the source material.
  It was modelled against the live dev API: `{ data: Invoice[], paging: { …,
  totalRecords } }`, where each row carries `customer.name` and a `status` array
  of `{ key, value }` flags (the active status is the one with `value: true`).
- Each invoice is created with **exactly one line item**, per requirement 2c.
  The create form is flat and mapped to the nested API payload in
  `toCreateInvoiceRequest` (`src/lib/schemas/invoice.ts`).
- `invoiceNumber`/`invoiceReference` are auto-generated as unique values so
  re-submitting doesn't collide.

## Tests

```bash
npm test
```

Covers: login schema, invoice form schema (including the due-date and country
-code rules), the flat-form → API-payload mapping, query-param defaults/coercion,
and a login-form render + validation test.

## Session expiry & refresh

The 101 Digital access token lives ~60 minutes. Rather than forcing a re-login,
`callWithRefresh` (`src/lib/server/client101.ts`) wraps every upstream invoice
call: on a 401 it exchanges the refresh token for a new access token, persists
the rotated tokens into the session cookie, and retries once. If the refresh
itself fails, the BFF returns 401 and the client axios interceptor
(`src/lib/client/axios.ts`) bounces the user to `/login`.

## Possible next steps

- Richer multi-line-item creation and tax/discount extension editing.
- E2E tests (Playwright) and CI.
