# Data Model: URL Shortener with User Authentication

**Phase**: 1 | **Date**: 2026-05-04 | **Plan**: [plan.md](./plan.md)

## Entities

### User

Represents a registered account. Owns zero or more short URLs.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | UUID | PRIMARY KEY, auto-generated | `uuid_generate_v4()` |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Lowercased before storage |
| `password_hash` | VARCHAR(255) | NOT NULL | bcrypt output; plaintext never stored |
| `role` | ENUM('user','admin') | NOT NULL, DEFAULT 'user' | Admin assigned via DB only (FR-020) |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

**Indexes**: `email` (unique index — enforces FR-001 and FR-002)

**Validation rules**:
- `email`: valid email format, max 255 chars
- `password`: min 8 characters (enforced at API layer; not stored)
- `role`: only assignable via DB migration or seed; no API write path for this field

---

### ShortUrl

Represents a mapping from a unique short code to a destination URL. Belongs to one User.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | UUID | PRIMARY KEY, auto-generated | |
| `short_code` | VARCHAR(16) | UNIQUE, NOT NULL | nanoid 8-char default; custom up to 16 chars |
| `destination_url` | VARCHAR(2048) | NOT NULL | http/https only; SSRF-safe |
| `user_id` | UUID | NOT NULL, FK → User.id | ON DELETE CASCADE |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |
| `expires_at` | TIMESTAMPTZ | NULLABLE | NULL means no expiry (FR-010) |
| `click_count` | INTEGER | NOT NULL, DEFAULT 0 | Incremented on each successful redirect (FR-012) |

**Indexes**:
- `short_code` (unique index — hot path for redirect lookup)
- `user_id` (index — dashboard query filters by owner)
- `(user_id, created_at DESC)` (composite — dashboard ordered listing)

**Validation rules**:
- `short_code`: alphanumeric + hyphens + underscores; 4–16 characters; no reserved words (see research.md blocklist)
- `destination_url`: valid http/https URL, max 2048 chars, not a private IP address
- `expires_at`: must be in the future at creation time if provided

---

## Relationships

```
User (1) ──── (0..*) ShortUrl
```

- A User owns zero or more ShortUrls.
- Deleting a User cascades to delete all their ShortUrls (`ON DELETE CASCADE`).
- A ShortUrl belongs to exactly one User.

---

## State Transitions — ShortUrl Lifecycle

```
[created] → [active]
             │
             ├─── expires_at reached ──→ [expired]   (redirect returns 404/410)
             │
             └─── owner deletes ────────→ [deleted]  (hard delete)
```

Expired links are NOT automatically purged from the database. They remain in the `short_urls` table with `expires_at` in the past. The redirect endpoint checks `expires_at < now()` at query time.

---

## TypeORM Entity Sketches

```typescript
// User entity (abbreviated — no code in spec, for reference only)
// Fields: id, email, passwordHash, role (enum), createdAt
// Relations: @OneToMany(() => ShortUrl, url => url.user)

// ShortUrl entity (abbreviated)
// Fields: id, shortCode, destinationUrl, userId, createdAt, expiresAt, clickCount
// Relations: @ManyToOne(() => User, user => user.urls)
```

---

## Migration Strategy

1. **Migration 001** — create `users` table with `uuid-ossp` extension enable
2. **Migration 002** — create `short_urls` table with FK to `users`
3. **Migration 003** — seed admin user (role set to `'admin'` directly; no API path)

Migrations run automatically on container startup via `typeorm migration:run`.
