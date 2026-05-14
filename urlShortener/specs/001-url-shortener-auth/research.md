# Research: URL Shortener with User Authentication

**Phase**: 0 | **Date**: 2026-05-04 | **Plan**: [plan.md](./plan.md)

## ORM Selection

**Decision**: TypeORM 0.3
**Rationale**: Explicitly requested in the feature description and aligns with the constitution's stated option. TypeORM integrates natively with NestJS via `@nestjs/typeorm`; entity decorators and migration support are mature. Prisma was the alternative but adds a separate binary (prisma-client) and a code-generation step that introduces complexity without benefit here.
**Alternatives considered**: Prisma 5 — rejected because TypeORM was explicitly chosen and both satisfy the project's needs equally.

---

## Short Code Generation

**Decision**: `nanoid` with 8-character URL-safe alphabet (`[A-Za-z0-9_-]`, 64 characters)
**Rationale**: nanoid is cryptographically secure (uses `crypto.getRandomValues`), produces compact URL-safe strings, and is widely used in Node.js. With 8 characters from a 64-symbol alphabet there are 64⁸ ≈ 281 trillion unique codes — effectively zero collision risk at personal-project scale. nanoid is ~2x faster than uuid and produces shorter output.
**Alternatives considered**:
- UUID v4 — rejected: 36 chars is too long for a short code; not human-friendly.
- Custom base62 counter — rejected: predictable enumeration attack surface; more complex.
- hashids — rejected: deterministic from input; not cryptographically unpredictable per constitution principle IV.

**Collision handling**: On insert, catch unique-constraint violation and retry with a newly generated code (max 3 retries before returning 500).

---

## JWT Strategy

**Decision**: Single access token, 24-hour expiry, RS256 signing (or HS256 with strong secret)
**Rationale**: This is a personal-use application with no high-security compliance requirement. A 24h access token avoids the UX friction of frequent re-login while remaining short enough to limit exposure from token theft. Refresh tokens would be the production-grade approach but add complexity (refresh endpoint, token rotation, revocation table) that violates the YAGNI principle for this v1 scope.
**Alternatives considered**:
- Access (15m) + Refresh (7d) token pair — deferred to v2; correct approach for a public-facing product.
- Session cookies — rejected: stateful server sessions conflict with the planned stateless API design.

**Implementation**:
- `@nestjs/jwt` + `@nestjs/passport` + `passport-jwt`
- JWT payload: `{ sub: userId, email, role }`
- `JwtAuthGuard` applied to all protected routes
- `RolesGuard` layered on top for admin routes

---

## Admin Role

**Decision**: Role enum on User entity (`role: 'user' | 'admin'`); NestJS `RolesGuard` + `@Roles()` custom decorator
**Rationale**: Simplest approach that satisfies FR-018 and FR-020. Role stored on the user row; no separate permissions table needed. Admin assignment done directly via SQL/migration seed (no self-registration path). The guard reads the role from the JWT payload — no extra DB query per request.
**Alternatives considered**:
- Separate `roles` table with many-to-many — rejected: over-engineered for two roles.
- Separate admin JWT token — rejected: unnecessary complexity.

---

## Rate Limiting

**Decision**: `@nestjs/throttler` with per-IP limits; applied globally with tighter limits on creation endpoint
**Configuration**:
- Global default: 60 requests / 60 seconds
- `POST /urls` (creation): 10 requests / 60 seconds (via `@Throttle` override)
- `GET /:code` (redirect): 120 requests / 60 seconds (higher; redirects are the hot path)
**Rationale**: Prevents abuse of the creation endpoint (link spam) and the redirect endpoint (enumeration). ThrottlerModule is the NestJS-native solution; no external middleware needed.

---

## URL Validation

**Decision**: `class-validator` `@IsUrl()` on DTO + custom pipe to block private/localhost destinations
**Rules**:
- Must be a valid URL (http or https scheme only)
- Must not resolve to private IP ranges (127.x, 10.x, 172.16-31.x, 192.168.x) to prevent SSRF
- Maximum length: 2048 characters (standard browser limit)
**Rationale**: Constitution principle IV mandates URL validation and no-open-redirect policy. `@IsUrl()` handles scheme/format validation; the custom pipe handles SSRF mitigation.
**Alternatives considered**: Regex-only validation — rejected: hard to maintain and easy to bypass with encoded characters.

---

## Short Code Conflict with Reserved Routes

**Decision**: Maintain a hardcoded blocklist of reserved route prefixes; reject custom codes matching any entry
**Blocklist**: `['auth', 'api', 'admin', 'login', 'register', 'dashboard', 'static', 'health']`
**Rationale**: The redirect controller registers `GET /:code` at the root, so any route the NestJS app registers at root level would shadow it (or vice versa). Blocking these at creation time is simpler than dynamic routing precedence management.

---

## Database Migrations

**Decision**: TypeORM migrations (`typeorm migration:generate` + `migration:run`)
**Rationale**: Migrations provide a reproducible schema history. Coolify runs `migration:run` as part of the API container's startup command, ensuring the schema is always up to date on deploy.
**Development**: `synchronize: true` in development environment only; always `false` in production.
