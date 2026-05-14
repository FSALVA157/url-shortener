# API Contracts: URL Shortener with User Authentication

**Phase**: 1 | **Date**: 2026-05-04 | **Plan**: [plan.md](../plan.md)
**Base URL**: `https://s-api.fsalva157.dev` (production) | `http://localhost:3000` (development)

---

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

Tokens are obtained from `POST /auth/login`. Token lifetime: 24 hours.

---

## Auth Endpoints

### POST /auth/register

Register a new user account.

**Auth required**: No

**Request body**:
```json
{
  "email": "user@example.com",
  "password": "minimum8chars"
}
```

**Responses**:

| Status | Condition | Body |
|--------|-----------|------|
| 201 | Account created | `{ "id": "uuid", "email": "user@example.com" }` |
| 409 | Email already registered | `{ "statusCode": 409, "message": "Email already in use" }` |
| 422 | Invalid email or password too short | `{ "statusCode": 422, "message": [...validation errors] }` |

---

### POST /auth/login

Authenticate and receive a JWT access token.

**Auth required**: No

**Request body**:
```json
{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

**Responses**:

| Status | Condition | Body |
|--------|-----------|------|
| 200 | Credentials valid | `{ "access_token": "eyJ...", "expires_in": 86400 }` |
| 401 | Invalid credentials | `{ "statusCode": 401, "message": "Invalid credentials" }` |
| 422 | Malformed request | `{ "statusCode": 422, "message": [...validation errors] }` |

---

## URL Endpoints

### POST /urls

Create a new short URL.

**Auth required**: Yes (any authenticated user)
**Rate limit**: 10 requests / 60 seconds per IP

**Request body**:
```json
{
  "destination_url": "https://example.com/very/long/path",
  "custom_code": "my-link",
  "expires_at": "2026-12-31T23:59:59Z"
}
```

Fields `custom_code` and `expires_at` are optional.

**Responses**:

| Status | Condition | Body |
|--------|-----------|------|
| 201 | Short URL created | `{ "id": "uuid", "short_code": "abc12345", "destination_url": "...", "short_url": "https://s.fsalva157.dev/abc12345", "expires_at": null, "click_count": 0, "created_at": "..." }` |
| 409 | Custom code already in use | `{ "statusCode": 409, "message": "Short code already taken" }` |
| 422 | Validation error (bad URL, reserved code, past expiry) | `{ "statusCode": 422, "message": [...validation errors] }` |
| 429 | Rate limit exceeded | `{ "statusCode": 429, "message": "Too Many Requests" }` |

---

### GET /urls

List the authenticated user's short URLs with statistics.

**Auth required**: Yes
**Rate limit**: Global (60 req/60s)

**Query parameters** (all optional):

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number |
| `limit` | integer | 20 | Items per page (max 100) |

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "short_code": "abc12345",
      "destination_url": "https://example.com/...",
      "short_url": "https://s.fsalva157.dev/abc12345",
      "click_count": 42,
      "created_at": "2026-05-04T10:00:00Z",
      "expires_at": null
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

---

### DELETE /urls/:id

Delete one of the authenticated user's short URLs.

**Auth required**: Yes (must be owner)
**Rate limit**: Global (60 req/60s)

**Path parameters**: `id` — UUID of the short URL

**Responses**:

| Status | Condition | Body |
|--------|-----------|------|
| 204 | Deleted successfully | (empty) |
| 403 | Authenticated user does not own this URL | `{ "statusCode": 403, "message": "Forbidden" }` |
| 404 | Short URL not found | `{ "statusCode": 404, "message": "Not found" }` |

---

## Redirect Endpoint

### GET /:code

Resolve a short code and redirect to the destination URL.

**Auth required**: No (public)
**Rate limit**: 120 requests / 60 seconds per IP

**Path parameters**: `code` — the short code

**Responses**:

| Status | Condition | Behaviour |
|--------|-----------|-----------|
| 302 | Valid, non-expired code | `Location` header set to destination URL; click counter incremented |
| 404 | Code not found or expired | Error page: "This link does not exist or has expired" |

---

## Admin Endpoints

All admin endpoints require the authenticated user to have `role: 'admin'`. Non-admin authenticated users receive `403 Forbidden`.

### GET /admin/urls

List all short URLs across all users.

**Auth required**: Yes (admin only)

**Query parameters** (all optional):

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number |
| `limit` | integer | 50 | Items per page (max 200) |
| `user_id` | UUID | — | Filter by owner |

**Response** (200): Same structure as `GET /urls` but includes `owner_email` field in each item.

---

### DELETE /admin/urls/:id

Delete any short URL regardless of ownership.

**Auth required**: Yes (admin only)

**Path parameters**: `id` — UUID of the short URL

**Responses**:

| Status | Condition | Body |
|--------|-----------|------|
| 204 | Deleted successfully | (empty) |
| 404 | Short URL not found | `{ "statusCode": 404, "message": "Not found" }` |

---

## Error Format

All error responses follow NestJS default format:

```json
{
  "statusCode": <number>,
  "message": "<string or array of strings>",
  "error": "<HTTP status text>"
}
```
