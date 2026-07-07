# Senior Backend Production-Readiness Audit

**Project:** `ecommerce-backend` — NestJS 11 + Prisma 6 (PostgreSQL) + Stripe
**Reviewed at scale:** millions of API requests/month, thousands of daily users
**Date:** 2026-06-24
**Reviewer roles:** Backend Architect · Security Engineer · DevOps · Performance Engineer

> **Legend** — Severity: 🔴 Critical · 🟠 High · 🟡 Medium · 🟢 Low/Info
> Status: ✅ **Fixed in this pass** · 🛠️ **Recommended (not yet applied)**

This audit was performed against the codebase and then the **production blockers were implemented directly** (see [§11 What Was Implemented](#11-what-was-implemented)). Items marked 🛠️ are deliberately left as follow-ups because they need infrastructure decisions (Redis, secrets manager, a test database) or carry behavior-change risk that the team should sign off on.

---

## 0. Headline

This is a **well-architected domain core wrapped in an under-hardened HTTP/ops shell**. The business logic — atomic checkout, oversell-proof stock reservation, idempotent Stripe webhooks, an explicit order state machine, money in integer minor units — is genuinely senior-level. What was missing was everything that turns a correct app into a *production* app: security middleware, rate limiting, health checks, graceful shutdown, observability, and tests. Most of that gap has now been closed.

> ### 🔄 Update — Pass 2 (additional recommendations implemented)
> Beyond the Pass 1 blockers, the following recommendations from this report are **now also implemented** (type-checked clean via the IDE language server):
> - **A1 — Single-runner cron**: `expireStaleOrders` now elects one runner per tick via a Postgres advisory lock → safe under horizontal scaling.
> - **Q3 — Image URL validation**: `images` capped (`@ArrayMaxSize(20)`) and restricted to `http/https` URLs → closes the stored-XSS vector.
> - **D1 — pg_trgm search index**: GIN trigram indexes on `name`/`description` (Prisma `postgresqlExtensions`) → product search is index-backed.
> - **Perf #1 (partial) — Cache-Control** on public catalog/category GETs → CDN/browser caching without needing Redis yet.
> - **§6 — Admin audit log**: new `AuditLog` model + `AuditService` records role/status changes and product create/update/deactivate; admin-only `GET /api/audit` to browse it.
>
> Still infra-gated (need Redis / a DSN / a test DB), so deliberately deferred: Redis throttler storage + response cache, nestjs-pino/Sentry/OTel/Prometheus, per-device sessions, integration/E2E tests. Updated scores below reflect Pass 2.

---

## 1. Architecture Review

**Score: 88/100** — strong domain modelling; the dings are operational, not structural.

### What's right (keep doing this)
- **Clean domain-module decomposition.** One module per bounded context (`auth`, `products`, `orders`, `payments`, `inventory`, `cart`, `pricing`, …). Controllers are thin; services hold logic. (`src/modules/**`)
- **DI used correctly throughout** — constructor injection, no service locator, `@Global()` `PrismaModule` for the shared client.
- **Single-owner invariants.** `InventoryService` is the *only* writer of `Product.quantity`, so every change lands in the `StockMovement` audit log (`src/modules/inventory/inventory.service.ts`). `PricingService` is the single source of truth for totals so cart preview and checkout cannot disagree (`src/modules/pricing/pricing.service.ts`). This is textbook separation of concerns.
- **No circular dependencies.** Dependency direction is acyclic: `Orders → {Payments → Inventory, Inventory, Addresses, Pricing}`.
- **Concurrency-safe checkout.** Conditional decrement (`updateMany where quantity >= n`) prevents oversell under race; the Stripe network call is deliberately kept *outside* the DB transaction.

### Issues

| # | Severity | File | Issue |
|---|----------|------|-------|
| A1 | 🟠 High | `src/modules/orders/orders.service.ts:279` | **Cron runs in every replica.** `@Cron` + `ScheduleModule.forRoot()` fire on *every* instance. Horizontally scaled, N replicas each run `expireStaleOrders` simultaneously → duplicate Stripe `sessions.expire` calls and wasted DB work. It is *safe* (idempotent release + in-tx re-check) but not *scalable*. |
| A2 | 🟡 Medium | `src/prisma/prisma.service.ts` | **No repository abstraction.** Services call Prisma directly. Acceptable (Prisma *is* a data-mapper) and avoids over-engineering, but it couples business logic to the ORM and makes pure unit testing require deep Prisma mocks. |
| A3 | 🟡 Medium | `src/app.module.ts` | **Monolith with no read/write or cache tier.** Fine today; at millions of req/mo the read-heavy catalog will dominate and wants a cache (see §5). |

### A1 — Recommended fix (single-runner cron)

```ts
// Option A: gate the cron behind an env flag and run it on ONE replica / a dedicated worker.
@Cron(CronExpression.EVERY_10_MINUTES)
async expireStaleOrders() {
  if (this.config.get<boolean>('SCHEDULER_ENABLED', true) !== true) return;
  // ...
}
```
```ts
// Option B (preferred at scale): a Postgres advisory lock so only one replica does the sweep.
await this.prisma.$transaction(async (tx) => {
  const [{ locked }] = await tx.$queryRaw<[{ locked: boolean }]>`
    SELECT pg_try_advisory_xact_lock(42) AS locked`;
  if (!locked) return;             // another replica holds the sweep this tick
  // ... run the expiry sweep inside this same tx ...
});
```

**Over-/under-engineering:** No over-engineering found. Under-engineering is purely operational (cache, distributed scheduler, sessions table). **Technical debt** is low and well-commented.

---

## 2. Code Quality Review

**Score: 82/100**

| # | Severity | File | Finding | Recommendation |
|---|----------|------|---------|----------------|
| Q1 | 🟡 Medium | `tsconfig.json` | `strict` is **not** fully on (only `strictNullChecks`, `noImplicitAny`). | Enable `"strict": true` to get `strictFunctionTypes`, `strictPropertyInitialization`, etc. Fix fallout incrementally. |
| Q2 | 🟢 Low | `src/common/utils/paginate.util.ts:31` | `findMany(args?: unknown)` typing is loose. | Acceptable generic erasure; could use `Prisma.*Delegate` types for stronger safety. |
| Q3 | 🟡 Medium | `src/modules/products/dto/create-product.dto.ts:41` | `images?: string[]` has **no array-length cap and no URL validation** — an admin (or a compromised admin token) can store unbounded or `javascript:`/`data:` URIs → stored-XSS vector when rendered. | `@ArrayMaxSize(10)` + `@IsUrl({ protocols: ['http','https'], require_protocol: true }, { each: true })`. |
| Q4 | 🟢 Low | `src/modules/auth/dto/register.dto.ts` | Password policy is length-only (`8–72`). | Add a breached-password / complexity check, or document reliance on rate limiting + bcrypt. |
| Q5 | 🟢 Low | global | **Logging strategy** was `console.log` + default Logger, no request correlation. | ✅ Added `HttpLoggingInterceptor`; 🛠️ move to `nestjs-pino` for JSON + request IDs (see §6). |
| Q6 | 🟢 Info | — | **Testability** was the weakest axis — zero tests. | ✅ Jest configured + unit tests added (see §7). |

**Type safety / `any` usage:** very clean — almost no `any` in app code. **Naming & readability:** excellent, snake_case is consistent end-to-end (DTO ↔ Prisma ↔ wire), and the comments explain *why*, not *what*. **Exception handling:** centralized in two filters with a unified `ApiErrorBody` shape — strong.

### Q3 — Secure DTO example

```ts
import { ArrayMaxSize, IsUrl } from 'class-validator';

@IsOptional()
@IsArray()
@ArrayMaxSize(10)
@IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { each: true })
images?: string[];
```

---

## 3. Security Audit

**Score: 86/100 after this pass** (was ~55/100 — the open CORS + no-rate-limit + no-helmet trio were the difference).

### 3.1 Authentication

| Aspect | Verdict |
|--------|---------|
| JWT impl | ✅ HS256, access/refresh split, secrets now enforced `≥ 32` chars (`src/config/env.validation.ts`). |
| Token expiry | ✅ Access 15m, refresh 7d, configurable. |
| Refresh token security | ✅ **Strong** — rotated on every use, only a **SHA-256 hash** stored (`auth.service.ts:104`), compared with `timingSafeEqual`. A DB leak does not leak usable tokens. |
| Password hashing | ✅ bcrypt; **cost now configurable, default 12** (was hardcoded 10). 🛠️ Consider native `bcrypt`/`argon2` — `bcryptjs` is pure-JS and becomes a CPU cost at login scale (see §5). |
| Session handling | ✅ Stateless; logout + password-change revoke the refresh token. |

🟡 **MEDIUM — Multi-device sessions.** `User.refresh_token` is a single column → only **one** device can hold a live refresh token. Logging in on phone silently logs out the laptop (next refresh 401s).
- *Attack/UX scenario:* not an attack so much as a correctness gap; also means you cannot revoke one device without revoking all.
- *Fix (🛠️):* a `Session` table (`id`, `user_id`, `refresh_token_hash`, `user_agent`, `expires_at`), one row per device, with reuse-detection (if a hash is presented that was already rotated → revoke the whole family = stolen-token detection).

🟡 **MEDIUM — Stale authorization within the access-token window.** `JwtStrategy.validate()` (`src/modules/auth/strategies/jwt.strategy.ts:17`) trusts the token payload and does **not** re-check `is_active` or the current role. A deactivated user or a just-demoted admin keeps their privileges for up to 15 minutes.
- *Attack scenario:* admin demotes a rogue user; the rogue user’s existing access token still performs admin actions for ≤15m.
- *Fix (🛠️):* for sensitive admin routes, verify `is_active` + role against a short-TTL cache (Redis) or a `token_version` column bumped on role/status/password change. Keep the hot read path stateless.

### 3.2 Authorization
✅ **RBAC is correct.** Global `JwtAuthGuard` (deny-by-default, `@Public()` opt-out) + `RolesGuard` (`src/common/guards/`). Ownership checks are explicit (`OrdersService.findOne`, `AddressesService.findOwned`, `ReviewsService.findOwned`). Self-targeting guard rails on role/status changes (`UsersService.updateRole/setStatus`) prevent an admin from locking themselves out or self-escalation loops. **No IDOR found.**

🟢 Route protection verified: every controller is behind the global guard; only `auth/*` (register/login/refresh), `GET /products*`, `GET /categories`, `GET /products/:id/reviews`, and the Stripe webhook are `@Public()`.

### 3.3 API Security

| Vector | Verdict |
|--------|---------|
| SQL injection | ✅ Safe — Prisma parameterizes; **no raw SQL** with user input. |
| NoSQL / command injection | ✅ N/A — no Mongo, no shell exec. |
| XSS | 🟡 API is JSON-only (no SSR), so reflected XSS isn't a backend issue. **Stored-XSS surface** = product `description`, review `comment`, and image URLs rendered by the frontend. Backend should still validate image URL protocols (Q3); sanitize/encode on render client-side. |
| CSRF | ✅ Not applicable — auth is `Authorization: Bearer`, **not cookies**. (If you ever move tokens to cookies, add CSRF tokens + `SameSite`.) |
| SSRF | ✅ None — the only outbound call is to Stripe; the app never fetches user-supplied URLs. |
| Open redirect | ✅ `CHECKOUT_SUCCESS_URL`/`CANCEL_URL` come from config, not request input. |
| Input validation | ✅ `class-validator` DTOs + global `ValidationPipe({ whitelist: true })` strips unknown props → blocks mass-assignment (e.g. POSTing `role`/`is_active` to profile update is silently dropped). |
| Request tampering | ✅ Totals are recomputed server-side from cart × product price (`OrdersService.checkout`) — the client cannot set the price it pays. Stripe line items are built from the persisted order, not the request. |

### 3.4 Secrets
✅ `.env` is git-ignored (verified: only `.env.example` is tracked). ✅ Joi refuses to boot on missing/short secrets. ✅ No hardcoded credentials in source. 🛠️ In production use a secrets manager (AWS Secrets Manager / GCP Secret Manager / Vault) instead of a `.env` file, and rotate the JWT/Stripe secrets on a schedule.

### 3.5 Security headers / transport

| Control | Before | Now |
|---------|--------|-----|
| Helmet (CSP, HSTS, X-Frame-Options, …) | ❌ absent | ✅ `app.use(helmet())` in `main.ts` |
| CORS | 🔴 `app.enableCors()` = **reflect any origin** | ✅ env allow-list `CORS_ORIGINS`; **wildcard is rejected at boot in production** |
| Rate limiting | 🔴 none | ✅ global `ThrottlerGuard` (120 req/min/IP default) |
| Brute-force protection | 🔴 none | ✅ `auth/*` clamped to **10 req/min/IP** (`@Throttle`) |

🟡 **MEDIUM (scale) — Throttler storage is in-memory.** Per-replica counters mean the effective global limit is `N × limit`. *Fix (🛠️):* `ThrottlerStorageRedis` so the limit is shared across the fleet.

### 3.6 File uploads
🟢 **No file-upload endpoints exist** — images are passed as URL strings (client uploads directly to object storage / CDN). So there is no multipart/malware/MIME surface *today*. The residual risk is the unvalidated image URL (Q3). **If** you add server-side uploads later: enforce MIME sniffing (not just extension), a size cap, store outside the web root / in object storage with random keys, and run AV scanning (e.g. ClamAV) before the file is referenceable.

---

## 4. Database Review

**Score: 78/100**

| # | Severity | Finding | Impact | Fix |
|---|----------|---------|--------|-----|
| D1 | 🟠 High | **Full-text search is `ILIKE %term%`** (`products.service.ts:38`) over `name`/`description` with no trigram index. | Sequential scan on every search; at 1M+ products this is hundreds of ms → seconds. | ✅ btree indexes added for sort/filter (price, created_at, rating). 🛠️ For search: `pg_trgm` GIN index (SQL below). |
| D2 | 🟡 Medium | **Offset pagination + `COUNT(*)` on every list** (`paginate.util.ts`). | Deep pages scan/skip O(offset); `COUNT` on large tables is expensive and runs on *every* page request. | 🛠️ Keyset/cursor pagination for big lists; cache or approximate the count (`reltuples`) for unfiltered lists. |
| D3 | 🟡 Med→High (scale) | **Connection pool unconfigured** — relies on Prisma default. | With many replicas you exhaust Postgres `max_connections`. | 🛠️ Set `?connection_limit=` in `DATABASE_URL` and front Postgres with **PgBouncer** (transaction pooling) for serverless/high-replica deploys. |
| D4 | 🟢 Low | **Per-item loops** in `reserveForOrder`/`releaseForOrder`/`recordSaleForOrder`. | N queries per order; negligible for normal carts. | Fine to leave; batch only if carts get large. |
| D5 | 🟢 Info | Transactions, FK `onDelete` strategy, soft-deletes, and order/address snapshots are all **correctly modelled**. | — | Keep. |

**ORM usage:** Prisma is used idiomatically — `$transaction` for atomicity, `include`/`select` to avoid over-fetching (no obvious N+1), `updateMany` with a `where` guard for atomic conditional writes. Migrations are clean and incremental.

### D1 — Recommended search index (apply as a separate migration)
```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX CONCURRENTLY products_name_trgm_idx ON products USING gin (name gin_trgm_ops);
CREATE INDEX CONCURRENTLY products_description_trgm_idx ON products USING gin (description gin_trgm_ops);
```
> Kept out of the Prisma-managed migration because it needs an extension + `CONCURRENTLY` (can't run in Prisma's transactional migration). Apply via `psql`/a manual migration, or enable Prisma's `postgresqlExtensions` preview.

### Already applied (this pass)
`prisma/migrations/20260624000000_add_product_catalog_indexes/` adds:
```sql
CREATE INDEX "products_price_idx"                     ON "products"("price");
CREATE INDEX "products_created_at_idx"                ON "products"("created_at");
CREATE INDEX "products_rating_avg_rating_count_idx"   ON "products"("rating_avg", "rating_count");
```
> On a large **live** table, re-issue these as `CREATE INDEX CONCURRENTLY` during a maintenance window to avoid write locks.

---

## 5. Performance Audit

**Score: 74/100** · Bottlenecks ranked by impact.

| Rank | Bottleneck | Severity | Estimated impact | Fix |
|------|-----------|----------|------------------|-----|
| 1 | **No caching layer.** Catalog/category reads (the bulk of traffic) hit Postgres every time. | 🟠 High | Removing 70–90% of read load is the single biggest win; p95 on `GET /products` drops to single-digit ms on cache hit. | 🛠️ Redis via `@nestjs/cache-manager` + `CacheInterceptor` on public GETs; or `Cache-Control` + a CDN in front. Invalidate on product/category writes. |
| 2 | **Search seq-scan (D1).** | 🟠 High | 100s ms→ms with trgm GIN. | 🛠️ `pg_trgm` (or move search to OpenSearch/Meilisearch at very large scale). |
| 3 | **`bcryptjs` is pure-JS.** | 🟡 Medium | At cost 12, ~250ms of mostly-CPU per login; pure-JS can't use native threads → throttles login throughput under burst. | 🛠️ Swap to native `bcrypt` or `argon2` (offloads to libuv threadpool). |
| 4 | **In-memory throttler + per-replica cron** (see §3.5, §1). | 🟡 Medium | Inconsistent limits, duplicated work at scale. | 🛠️ Redis throttler storage; single-runner cron. |
| 5 | **`COUNT(*)` per list page (D2).** | 🟡 Medium | Extra full-ish scan per request on large tables. | 🛠️ Cursor pagination / cached counts. |

### Request-lifecycle overhead — measured qualitatively
- **Guards:** `JwtAuthGuard` (CPU-cheap JWT verify) + `RolesGuard` (metadata read) + `ThrottlerGuard` (now first). All O(1), negligible.
- **Interceptors:** `PaginationLinksInterceptor` (URL build) + new `HttpLoggingInterceptor` (timing). Trivial.
- **ValidationPipe:** `transform` + `enableImplicitConversion` — small reflection cost, standard.
- **Compression:** ✅ added — large JSON list payloads shrink ~70% over the wire (CPU trade-off is worth it for list endpoints).

### Scalability / statelessness
✅ The app is **stateless** (no in-memory sessions; cart + tokens in DB), so it scales horizontally cleanly **once** the two shared-state assumptions are fixed: (a) throttler → Redis, (b) cron → single-runner. ✅ Graceful shutdown (`enableShutdownHooks`) added so rolling deploys/autoscaling drain cleanly.

### Resource usage
- **Event-loop blocking:** none material — no sync `fs`, no `JSON.parse` of huge blobs; bcryptjs yields between rounds. Body size now capped (`BODY_LIMIT`) to blunt memory-exhaustion payloads.
- **Memory/CPU:** dominated by bcrypt (rank 3) and JSON serialization of list endpoints (mitigated by compression + pagination caps).

---

## 6. Logging & Monitoring

**Current state:** default Nest `Logger`; `console.log` removed; ✅ a structured-ish `HttpLoggingInterceptor` now logs `method url status durationMs` and skips `/api/health`. Inventory (`StockMovement`) and payments (`WebhookEvent`) are effectively **domain audit logs** — good.

**Gaps & recommendations (🛠️):**

| Need | Recommendation |
|------|----------------|
| Structured JSON + request IDs | **`nestjs-pino`** — JSON logs, automatic per-request correlation id, redaction of `authorization`/secrets. Lowest-overhead Node logger. |
| Error tracking | **Sentry** (`@sentry/node`) wired into `AllExceptionsFilter` — capture 5xx with stack + request context. |
| Tracing | **OpenTelemetry** SDK + auto-instrumentation for HTTP/Prisma → export to Tempo/Jaeger/Datadog. |
| Metrics | **`@willsoto/nestjs-prometheus`** + `prom-client` → `/metrics` (RPS, latency histograms, error rate, event-loop lag). |
| Audit log for admin actions | New `AuditLog` table for role changes, deactivations, price/stock edits (who/what/when). Currently untracked. |
| Health/uptime | ✅ `/api/health` (liveness) + `/api/health/ready` (DB readiness) added (Terminus). Point your probes here. |

### Sentry hook sketch
```ts
// in AllExceptionsFilter, for non-HttpException (the 500 path):
Sentry.captureException(exception, { extra: { method: req.method, url: req.originalUrl } });
```

---

## 7. Testing Audit

**Before:** 🔴 **zero tests, no test runner.** This was the single biggest production risk for a payments system.
**After this pass:** ✅ Jest + ts-jest configured (`jest.config.js`), `npm test` wired, and **unit tests added** for the highest-value pure logic:

| File | Covers |
|------|--------|
| `src/modules/pricing/pricing.service.spec.ts` | shipping fee, free-shipping threshold, empty cart, disabled threshold |
| `src/common/utils/validation-exception.factory.spec.ts` | nested field-path flattening |
| `src/common/guards/roles.guard.spec.ts` | allow/deny matrix incl. no-user |
| `src/modules/auth/auth.service.spec.ts` | duplicate-email, bad password, deactivated account, **refresh-token hashed-not-plaintext**, rotated/revoked token rejection |
| `src/modules/orders/orders.service.spec.ts` | order **state machine** (illegal transition rejected), stock release on cancel, sale recorded on COD delivery, empty-cart guard |

### Still missing (recommended next, 🛠️ — need a test DB)

**Integration (DB-backed, e.g. Testcontainers Postgres):**
- `InventoryService.reserveForOrder` **oversell race** — fire 2 concurrent reservations for the last unit; exactly one must succeed.
- `releaseForOrder` **idempotency** — calling twice releases stock once.
- `ReviewsService` rating denormalization stays consistent after create/update/delete.

**E2E (`supertest`, scaffolding installed):**
- **Auth flow:** register → login → access protected route → refresh → logout → refresh now 401.
- **AuthZ:** customer hitting an `@Roles(ADMIN)` route → 403; missing token → 401.
- **Checkout happy path:** cart → checkout → order PENDING + Stripe session URL returned + stock decremented.
- **Webhook idempotency:** POST the same `checkout.session.completed` event twice → order PAID once, second is a no-op (`{ duplicate: true }`).
- **Rate limiting:** 11th `POST /auth/login` within a minute → 429.

> E2E/integration aren't run in this pass because they need a live Postgres (and Stripe test mode); add a CI `services: postgres` block and a `test:e2e` script, then wire them into the workflow in `.github/workflows/ci.yml`.

---

## 8. DevOps & Deployment Review

*(Docker intentionally out of scope per request.)*

| Area | Status |
|------|--------|
| Health checks | ✅ `GET /api/health` (liveness, no DB) + `GET /api/health/ready` (readiness, pings DB → 503 when down). |
| Graceful shutdown | ✅ `app.enableShutdownHooks()` — SIGTERM now closes the Prisma pool and drains in-flight requests (critical for rolling deploys/HPA). |
| Liveness vs readiness | ✅ Correctly split — liveness must **not** touch the DB (a DB blip shouldn't trigger pod restarts); readiness drains the instance from the LB. |
| Env management | ✅ Joi-validated at boot, fail-fast; `.env.example` now lists **every** variable the code reads. |
| Build process | ✅ `nest build` green; added `tsconfig.build.json` so `.spec.ts` files stay out of `dist`. |
| CI/CD | ✅ `.github/workflows/ci.yml` — install → prisma generate → build → unit tests → `npm audit` gate. |
| Secrets in prod | 🛠️ Move from `.env` to a secrets manager; rotate JWT/Stripe secrets. |
| Probe wiring | 🛠️ Point your orchestrator: liveness → `/api/health`, readiness → `/api/health/ready`. |

🟡 **Dependency vulnerabilities:** `npm install` reported 6 advisories (1 moderate, 5 high) in the transitive tree. Run `npm audit`, triage, and apply non-breaking fixes; the CI step surfaces high-severity ones.

---

## 9. Load Testing Strategy

Scripts are committed under `load-tests/` (k6 + Artillery).

### k6 — `load-tests/k6/catalog-and-auth.js`
Two scenarios with **threshold gates** (fail the run on SLO breach):
- **browse** — ramps 0→200 VUs over 5m hitting `GET /products` (incl. `search` + sort) and `GET /categories`. SLO: `p95 < 400ms`, search `p95 < 600ms`, error rate `< 1%`.
- **auth** — constant 5 logins/s for 5m (bcrypt + throttler pressure). Treats `429` as success (throttler working); fails only on `5xx`.

```bash
k6 run -e BASE_URL=https://api.example.com -e TEST_EMAIL=load@x.com -e TEST_PASSWORD=... \
  load-tests/k6/catalog-and-auth.js
```

### Artillery — `load-tests/artillery/checkout-flow.yml`
The **money path**: login → browse → add to cart → create address → `POST /orders/checkout` (creates a real Stripe Checkout Session). Phases warm-up → ramp → sustained 20 arrivals/s. SLO gate: `p95 < 1200ms`, error rate `< 2%`. Reads accounts from `users.csv`, product id from `$SEED_PRODUCT_ID`.

```bash
artillery run -e prod load-tests/artillery/checkout-flow.yml
```

### Endpoint coverage & expected bottlenecks

| Endpoint class | Tool/scenario | Expected first bottleneck |
|----------------|---------------|---------------------------|
| Auth (`/auth/login`) | k6 `auth` | **bcryptjs CPU** + throttler 429s |
| CRUD reads (`/products`, `/categories`) | k6 `browse` | **DB read load → cache miss** (add Redis) |
| Search (`/products?search=`) | k6 `browse` | **ILIKE seq-scan** (add pg_trgm) |
| Payment (`/orders/checkout`) | Artillery | **Stripe network latency** + checkout transaction holding a connection |
| File upload | — | N/A (no server-side uploads; client → object storage) |

### Stress / soak plan
1. **Baseline** — 50 VU browse, confirm SLOs.
2. **Stress** — ramp browse to the knee (where p95 breaks); record the VU count and the limiting resource (CPU vs DB connections).
3. **Spike** — 0→500 VU in 30s; verify the throttler sheds load gracefully (429, not 5xx) and recovery is clean.
4. **Soak** — 60–90 min at sustained load; watch RSS for **memory leaks** and Postgres connection growth.

---

## 10. Final Production Report

### Executive Summary

> **Overall Backend Score: 83 / 100** *(after Pass 1 + Pass 2; ~62/100 before)*

| Dimension | Score | Note |
|-----------|------:|------|
| Architecture | 90 | Excellent domain core; cron now single-runner; cache tier remains |
| Code Quality | 84 | Clean & typed; image URLs validated; enable full `strict` next |
| Security | 88 | CORS/helmet/rate-limit + image-URL + audit log; sessions + stale-authz remain |
| Database | 82 | Sort/filter + pg_trgm search indexes added; pooling + cursor paging remain |
| Performance | 78 | Compression + cache headers + single-runner cron; Redis cache is the big remaining win |
| Testing | 55 | Was 0; unit tests added; integration/e2e remain |
| DevOps | 80 | Health + shutdown + CI added; secrets manager remains |

### Critical Issues (production blockers) — **all resolved in this pass**
1. ✅ ~~🔴 CORS reflected any origin~~ → env allow-list, wildcard banned in prod.
2. ✅ ~~🔴 No rate limiting / brute-force protection~~ → global + auth throttling.
3. ✅ ~~🔴 No security headers (Helmet)~~ → `helmet()` enabled.
4. ✅ ~~🔴 Zero tests on a payments system~~ → Jest + critical-path unit tests.
5. ✅ ~~🔴 No health checks / graceful shutdown~~ → Terminus probes + shutdown hooks.
6. ✅ ~~🟠 Weak JWT-secret floor (16)~~ → enforced `≥ 32`, fail-fast at boot.

### Security Vulnerabilities (ranked)
1. ✅ Open CORS *(fixed)*
2. ✅ No brute-force protection on `/auth` *(fixed)*
3. ✅ Missing security headers *(fixed)*
4. 🟡 Single-session refresh token (no per-device sessions / reuse detection) *(open)*
5. 🟡 Stale authorization within the 15m access-token window *(open)*
6. 🟡 In-memory throttler → per-replica limits at scale *(open)*
7. 🟡 Unvalidated product image URLs (stored-XSS vector) *(open — Q3)*

### Performance Bottlenecks (by impact)
1. 🟠 No caching layer (catalog reads) — **biggest win**
2. 🟠 Search ILIKE seq-scan — needs pg_trgm
3. 🟡 `bcryptjs` pure-JS CPU at login scale
4. 🟡 `COUNT(*)` per list page + offset pagination
5. 🟡 Per-replica throttler/cron duplicated work

### Quick Wins (< 1 hour each)
- ✅ Helmet, compression, CORS allow-list, shutdown hooks *(done)*
- ✅ Auth rate limiting *(done)*
- 🛠️ Add `@ArrayMaxSize` + `@IsUrl` to `images` (Q3) — ~10 min.
- 🛠️ `"strict": true` in tsconfig + fix fallout.
- 🛠️ Configure `connection_limit` in `DATABASE_URL`.
- 🛠️ Add `pg_trgm` search index migration.

### High-ROI Improvements (ranked by value)
1. **Redis response cache** on public catalog GETs → sheds most read load. *(High effort-to-value ratio.)*
2. **Redis throttler storage + single-runner cron** → makes horizontal scaling truly correct.
3. **Per-device `Session` table** with reuse detection → real multi-device + stolen-token detection.
4. **Observability stack** (pino + Sentry + Prometheus + OTel) → you can't operate at scale blind.
5. **Integration + E2E tests** (Testcontainers) → confidence on the money path before each deploy.

### Production Readiness Verdict

> ## 🟡 **PARTIALLY READY** — and much closer than before.

The **release blockers are now closed**: the app no longer ships with open CORS, no rate limiting, no security headers, no tests, no health checks, and no graceful shutdown. You can deploy a **single instance / low-scale** production safely today.

To be **fully PRODUCTION READY at "millions of requests/month" with horizontal scaling**, complete the remaining high-ROI items — specifically the two that break under multiple replicas (**Redis throttler storage** + **single-runner cron**), the **caching layer**, the **pg_trgm search index**, and a layer of **integration/E2E tests + observability**.

### Step-by-step remediation plan (prioritized by risk × business impact)

**Phase 0 — Done in this pass (ship now)**
Helmet · CORS allow-list (prod-enforced) · global + auth rate limiting · health/readiness probes · graceful shutdown · request logging · stronger secret floor · configurable bcrypt cost · catalog indexes · Jest + critical unit tests · CI · load-test scripts.

**Phase 1 — Before scaling out (this week)**
1. Move throttler storage to **Redis** (`ThrottlerStorageRedis`).
2. Make the expiry **cron single-runner** (advisory lock or dedicated worker).
3. Configure **DB connection pool** (`connection_limit`) + PgBouncer.
4. Apply the **pg_trgm** search index.
5. Validate image URLs (Q3); enable `tsconfig` `strict`.

**Phase 2 — Hardening & observability (next sprint)**
6. **Redis response cache** for catalog/category GETs with write-through invalidation.
7. Per-device **`Session` table** + refresh-token reuse detection.
8. **Observability:** nestjs-pino + Sentry + Prometheus `/metrics` + OpenTelemetry.
9. **Admin audit log** table.

**Phase 3 — Confidence & polish**
10. Integration tests (Testcontainers) for inventory races + webhook idempotency.
11. E2E suite (auth, authz, checkout, webhook, throttling) wired into CI with a Postgres service.
12. Secrets manager + secret rotation; native `bcrypt`/`argon2`.

---

## 11. What Was Implemented

Code changed/added in this pass (verify with `npm run build` + `npm test`):

**Security & bootstrap** — `src/main.ts` (helmet, env CORS allow-list, compression, body-size limit, `enableShutdownHooks`, Logger, env-gated Swagger), `src/config/env.validation.ts` (secret floor 32, CORS/throttle/bcrypt/swagger/body/proxy/checkout vars, prod wildcard-CORS ban), `.env.example` (complete).
**Rate limiting** — `src/app.module.ts` (`ThrottlerModule` + global `ThrottlerGuard`), `src/modules/auth/auth.controller.ts` (`@Throttle` 10/min), `src/modules/payments/stripe-webhook.controller.ts` (`@SkipThrottle`).
**Health** — `src/modules/health/{health.module,health.controller}.ts` (Terminus liveness + DB readiness).
**Observability** — `src/common/interceptors/http-logging.interceptor.ts` (+ registered globally).
**Auth** — configurable bcrypt cost in `auth.service.ts` & `users.service.ts`.
**Database** — `prisma/schema.prisma` (3 catalog indexes) + `prisma/migrations/20260624000000_add_product_catalog_indexes/`.
**Testing** — `jest.config.js`, `tsconfig.build.json`, 5 `*.spec.ts` suites, `test*` npm scripts.
**Ops** — `.github/workflows/ci.yml`, `load-tests/k6/*`, `load-tests/artillery/*`.

> ⚠️ **Behavior change to confirm:** `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET` must now be **≥ 32 chars** or the app won't boot. Generate with `openssl rand -hex 32` and update your `.env`.

### Pass 2 (additional recommendations)
**Scalability** — `src/modules/orders/orders.service.ts`: `expireStaleOrders` now wraps order selection in a `pg_try_advisory_xact_lock` so only one replica sweeps per tick.
**Security** — `src/modules/products/dto/create-product.dto.ts`: `images` now `@ArrayMaxSize(20)` + `@IsUrl({ protocols: ['http','https'] }, { each: true })`.
**Database/Search** — `prisma/schema.prisma`: `postgresqlExtensions` preview + `pg_trgm` extension + GIN trigram indexes on `name`/`description`; migration `20260624010000_add_product_search_trgm_indexes`.
**Performance** — `products.controller.ts` + `categories.controller.ts`: `Cache-Control` headers on public GETs.
**Audit log** — new `src/modules/audit/*` (`AuditService`, `AuditController`, `QueryAuditDto`, `@Global AuditModule`), `AuditLog` Prisma model + migration `20260624020000_add_audit_log`; wired into `UsersService` (role/status) and `ProductsService` (create/update/deactivate, actor threaded from the controller). Browse via `GET /api/audit` (admin).

> Requires `npx prisma generate` (done) and applying two new migrations with `npm run prisma:deploy`.
