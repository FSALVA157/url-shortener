# Tasks: URL Shortener with User Authentication

**Input**: Design documents from `specs/001-url-shortener-auth/`
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | contracts/api.md ✅ | quickstart.md ✅

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US5)
- All task descriptions include exact file paths

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize both apps with dependencies and Docker configuration.

- [x] T001 Initialize NestJS project in apps/api/ with package.json, tsconfig.json and all backend dependencies: @nestjs/core, @nestjs/common, @nestjs/typeorm, typeorm, pg, @nestjs/jwt, @nestjs/passport, passport, passport-jwt, bcrypt, nanoid, @nestjs/throttler, class-validator, class-transformer and their @types
- [x] T002 [P] Initialize React+Vite project in apps/web/ with package.json, vite.config.ts and all frontend dependencies: react, react-dom, react-router-dom, typescript and dev tooling (vitest, @testing-library/react optional)
- [x] T003 Configure ESLint and Prettier for apps/api/ in apps/api/.eslintrc.js and apps/api/.prettierrc
- [x] T004 [P] Configure ESLint and Prettier for apps/web/ in apps/web/.eslintrc.js and apps/web/.prettierrc
- [x] T005 Create production Dockerfile for apps/api/ in apps/api/Dockerfile (multi-stage: build → runner, Node 20 LTS)
- [x] T006 [P] Create production Dockerfile for apps/web/ in apps/web/Dockerfile (multi-stage: build → nginx serve static)

**Checkpoint**: Both apps scaffold and Docker images build successfully.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core database entities, migrations, and shared infrastructure that ALL user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T007 Configure TypeORM DataSource with environment-driven connection in apps/api/src/data-source.ts and wire TypeOrmModule.forRootAsync into apps/api/src/app.module.ts (synchronize: true in dev, false in prod; migrations auto-run)
- [x] T008 Create User TypeORM entity in apps/api/src/users/user.entity.ts — fields: id (UUID PK), email (VARCHAR 255, UNIQUE), passwordHash (VARCHAR 255), role (ENUM 'user'|'admin', DEFAULT 'user'), createdAt (TIMESTAMPTZ)
- [x] T009 [P] Create ShortUrl TypeORM entity in apps/api/src/urls/short-url.entity.ts — fields: id (UUID PK), shortCode (VARCHAR 16, UNIQUE), destinationUrl (VARCHAR 2048), userId (UUID FK → users.id ON DELETE CASCADE), createdAt (TIMESTAMPTZ), expiresAt (TIMESTAMPTZ NULLABLE), clickCount (INT DEFAULT 0); indexes on shortCode, userId, and (userId, createdAt DESC)
- [x] T010 Generate Migration 001 in apps/api/src/migrations/ to enable uuid-ossp extension and create the users table with all fields and the unique index on email
- [x] T011 Generate Migration 002 in apps/api/src/migrations/ to create the short_urls table with FK constraint to users.id (ON DELETE CASCADE) and all three indexes from the data model
- [x] T012 Generate Migration 003 in apps/api/src/migrations/ to seed an initial admin user row (role = 'admin'; use bcrypt hash for a placeholder password documented in quickstart.md)
- [x] T013 Configure @nestjs/throttler with ThrottlerModule.forRoot in apps/api/src/app.module.ts — global default: 60 req/60s; redirect override: 120 req/60s; creation override: 10 req/60s
- [x] T014 Configure global ValidationPipe (whitelist: true, forbidNonWhitelisted: true, transform: true) and global HttpExceptionFilter in apps/api/src/main.ts
- [x] T015 [P] Configure CORS (allow apps/web origin) and Swagger/OpenAPI module (optional, dev only) in apps/api/src/main.ts

**Checkpoint**: Migrations run successfully, tables created in PostgreSQL, app boots without errors.

---

## Phase 3: User Story 1 — User Registration and Login (Priority: P1) 🎯 MVP

**Goal**: Visitors can register and log in; authenticated sessions gate all protected routes.

**Independent Test**: Register a new account via POST /auth/register → log in via POST /auth/login → use returned JWT to call a protected endpoint → confirm 401 without a token.

### Implementation

- [x] T016 Create UsersModule with UsersService (findByEmail, findById, create) in apps/api/src/users/users.module.ts and apps/api/src/users/users.service.ts; inject TypeORM repository for User entity
- [x] T017 [P] Create RegisterDto (email: IsEmail, password: MinLength(8)) and LoginDto in apps/api/src/auth/dto/register.dto.ts and apps/api/src/auth/dto/login.dto.ts using class-validator decorators
- [x] T018 [P] Implement JWT strategy (passport-jwt ExtractJwt.fromAuthHeaderAsBearerToken, payload: { sub, email, role }) in apps/api/src/auth/strategies/jwt.strategy.ts
- [x] T019 Implement JwtAuthGuard extending AuthGuard('jwt') in apps/api/src/auth/guards/jwt-auth.guard.ts
- [x] T020 [P] Create @Roles() custom decorator in apps/api/src/common/decorators/roles.decorator.ts and RolesGuard (reads role from JWT payload, no extra DB call) in apps/api/src/common/guards/roles.guard.ts
- [x] T021 Implement AuthService with register (hash password with bcrypt, reject duplicate email with 409) and login (validate credentials, sign JWT with @nestjs/jwt, return access_token + expires_in: 86400) in apps/api/src/auth/auth.service.ts
- [x] T022 Implement AuthController with POST /auth/register → 201 {id, email} and POST /auth/login → 200 {access_token, expires_in} in apps/api/src/auth/auth.controller.ts; wire AuthModule with UsersModule, PassportModule, JwtModule in apps/api/src/auth/auth.module.ts
- [x] T023 [P] [US1] Create API service base (baseUrl from VITE_API_BASE_URL, typed fetch wrapper, token storage in localStorage) and auth functions register() and login() in apps/web/src/services/api.ts
- [x] T024 [P] [US1] Create RegisterPage component with email+password form, calls api.register(), redirects to login on success in apps/web/src/pages/Register.tsx
- [x] T025 [P] [US1] Create LoginPage component with email+password form, calls api.login(), stores JWT, redirects to dashboard in apps/web/src/pages/Login.tsx
- [x] T026 [US1] Set up React Router in apps/web/src/main.tsx with routes: / → redirect to /login, /register, /login, /dashboard (protected), /admin (protected+admin); create ProtectedRoute wrapper in apps/web/src/components/ProtectedRoute.tsx that redirects to /login when no valid token

**Checkpoint**: Registration and login work end-to-end; dashboard route returns 401 without a JWT; frontend register/login forms authenticate and store the token.

---

## Phase 4: User Story 2 — Create Short URL + Public Redirect (Priority: P2)

**Goal**: Authenticated users can create short URLs; anyone can follow a short link to its destination.

**Independent Test**: Log in → POST /urls with a valid destination URL → receive a short_url → open the short URL in a browser → confirm redirect to the original destination → confirm click_count incremented on a second GET /urls call.

### Implementation

- [x] T027 Implement IsPrivateUrl custom class-validator decorator (blocks 127.x, 10.x, 172.16-31.x, 192.168.x, localhost) in apps/api/src/common/validators/is-private-url.validator.ts
- [x] T028 [P] Create RESERVED_CODES constant array in apps/api/src/common/constants/reserved-codes.constant.ts with blocklist: ['auth', 'api', 'admin', 'login', 'register', 'dashboard', 'static', 'health']
- [x] T029 Create CreateUrlDto (destinationUrl: @IsUrl http/https + @IsPrivateUrl + MaxLength(2048); customCode: optional alphanumeric/hyphens/underscores 4–16 chars, not in RESERVED_CODES; expiresAt: optional @IsDateString future date) in apps/api/src/urls/dto/create-url.dto.ts
- [x] T030 Implement UrlsService.createUrl in apps/api/src/urls/urls.service.ts — generate 8-char nanoid short code (retry on unique constraint violation, max 3 retries), reject reserved/duplicate custom codes with 409, persist ShortUrl entity, return created record
- [x] T031 [US2] Implement UrlsController with POST /urls (JwtAuthGuard, @Throttle 10/60s, inject authenticated user from JWT) returning 201 UrlResponseDto in apps/api/src/urls/urls.controller.ts; wire UrlsModule in apps/api/src/urls/urls.module.ts
- [x] T032 [US2] Create RedirectModule and RedirectController with GET /:code in apps/api/src/redirect/redirect.controller.ts — look up shortCode, check expiresAt < now() → 404, increment clickCount atomically, respond with 302 Location header; register redirect module last so /:code does not shadow other routes; wire in apps/api/src/redirect/redirect.module.ts
- [x] T033 [P] [US2] Add createUrl(dto) function to apps/web/src/services/api.ts returning the full UrlResponseDto shape
- [x] T034 [P] [US2] Create LinkForm component (destination URL input, optional custom code, optional expiry date, submit button, error display) in apps/web/src/components/LinkForm.tsx
- [x] T035 [US2] Scaffold Dashboard page with LinkForm at the top; on successful creation display the generated short URL with a copy button in apps/web/src/pages/Dashboard.tsx

**Checkpoint**: Authenticated users can create short URLs; any visitor following the short URL is redirected; click count increments per visit; expired and unknown codes return a 404/error response.

---

## Phase 5: User Story 3 — Personal Dashboard with Link Statistics (Priority: P3)

**Goal**: Authenticated users see their own links with click counts and creation dates.

**Independent Test**: Create several short URLs under one account → access some of them → GET /urls → confirm the response includes correct click_count and created_at for each link; confirm no links from other accounts appear.

### Implementation

- [x] T036 Add UrlsService.findByUser(userId, page, limit) in apps/api/src/urls/urls.service.ts — query by userId ordered by (userId, createdAt DESC) composite index, return paginated result {data, total, page, limit}
- [x] T037 [US3] Implement GET /urls endpoint (JwtAuthGuard, pagination query params page/limit) in apps/api/src/urls/urls.controller.ts returning PaginatedUrlsDto
- [x] T038 [P] [US3] Add getUrls(page?, limit?) function to apps/web/src/services/api.ts returning PaginatedResponse shape
- [x] T039 [P] [US3] Create LinkRow component displaying: short code (as clickable link), destination URL (truncated), creation date, click count badge in apps/web/src/components/LinkRow.tsx
- [x] T040 [P] [US3] Create StatsBadge component (click count with icon) in apps/web/src/components/StatsBadge.tsx
- [x] T041 [US3] Implement full Dashboard page: fetch paginated links on mount, render list of LinkRow components, add pagination controls; refresh list after URL creation via LinkForm in apps/web/src/pages/Dashboard.tsx

**Checkpoint**: Dashboard shows correct link statistics per user; click counts match actual redirect calls; no cross-user data leaks.

---

## Phase 6: User Story 4 — Delete Own Short URL (Priority: P4)

**Goal**: Authenticated users can permanently delete their own links; deleted codes stop redirecting.

**Independent Test**: Create a link → delete it via DELETE /urls/:id → confirm 204 → confirm the short code returns 404 on redirect → confirm the link no longer appears in GET /urls.

### Implementation

- [x] T042 Add UrlsService.deleteUrl(id, userId) in apps/api/src/urls/urls.service.ts — find by id, throw 404 if not found, throw 403 if userId does not match owner, hard delete
- [x] T043 [US4] Implement DELETE /urls/:id endpoint (JwtAuthGuard) in apps/api/src/urls/urls.controller.ts returning 204 No Content
- [x] T044 [P] [US4] Add deleteUrl(id) function to apps/web/src/services/api.ts
- [x] T045 [US4] Add delete button to LinkRow component in apps/web/src/components/LinkRow.tsx — on click: confirm dialog, call api.deleteUrl, trigger parent list refresh; disable button during in-flight request

**Checkpoint**: Owner can delete their link; deleted code returns 404 on redirect; attempt to delete another user's link returns 403.

---

## Phase 7: User Story 5 — Admin Dashboard (Priority: P5)

**Goal**: Admin users can view all short URLs across all accounts and delete any link.

**Independent Test**: Log in as admin → GET /admin/urls → confirm all users' links appear with owner_email field → DELETE /admin/urls/:id for a link owned by another user → confirm 204 and redirect returns 404; confirm a regular user gets 403 on GET /admin/urls.

### Implementation

- [x] T046 Create AdminModule and AdminService in apps/api/src/admin/ — implement findAll(page, limit, userId?) joining ShortUrl with User to include ownerEmail, and deleteAny(id) that deletes regardless of ownership (throws 404 if not found)
- [x] T047 [US5] Implement AdminController with GET /admin/urls (JwtAuthGuard + RolesGuard @Roles('admin'), pagination + optional user_id filter) and DELETE /admin/urls/:id in apps/api/src/admin/admin.controller.ts; wire AdminModule in apps/api/src/app.module.ts
- [x] T048 [P] [US5] Add getAdminUrls(page?, limit?, userId?) and adminDeleteUrl(id) functions to apps/web/src/services/api.ts
- [x] T049 [US5] Create AdminDashboard page displaying all users' links with owner email, click count, and delete action in apps/web/src/pages/AdminDashboard.tsx
- [x] T050 [US5] Add /admin route to React Router in apps/web/src/main.tsx protected by both authentication and role='admin' check; redirect non-admin users to /dashboard

**Checkpoint**: Admin can view and delete any link; non-admin authenticated users get 403; unauthenticated users get 401.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final wiring, environment setup, local dev tooling, and validation.

- [x] T051 Wire all NestJS modules (UsersModule, AuthModule, UrlsModule, RedirectModule, AdminModule) into AppModule imports array in apps/api/src/app.module.ts; verify no circular dependency warnings
- [x] T052 [P] Create NotFound page in apps/web/src/pages/NotFound.tsx and wire it as the catch-all route in React Router
- [x] T053 Create docker-compose.yml at repository root orchestrating: postgres:16 container (internal network, no public port), api container (depends_on postgres, env from .env), web container (optional, for full-stack local testing)
- [x] T054 Run quickstart.md validation end-to-end: install deps → start PostgreSQL → run migrations → start API → create account → create short URL → follow redirect → verify click count → confirm admin seed works

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 — no dependency on other user stories
- **US2 (Phase 4)**: Depends on Phase 2 — no dependency on US1 (auth guard reused from US1 foundation)
- **US3 (Phase 5)**: Depends on US2 (needs ShortUrl data and click counts)
- **US4 (Phase 6)**: Depends on US2 (needs existing links to delete)
- **US5 (Phase 7)**: Depends on US1 (needs RolesGuard) and US2 (links exist)
- **Polish (Phase 8)**: Depends on all phases above

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no story dependencies
- **US2 (P2)**: Can start after Phase 2 — depends on auth infrastructure from US1 (JwtAuthGuard must be complete)
- **US3 (P3)**: Depends on US2 (links must be creatable before dashboard can show stats)
- **US4 (P4)**: Depends on US2 (links must exist to be deleted)
- **US5 (P5)**: Depends on US1 (RolesGuard) and US2 (links from multiple users)

### Within Each User Story

- Backend entities → services → controllers (sequential)
- Frontend API service → components → pages (sequential)
- Backend and frontend [P] tasks within the same story can run in parallel

### Parallel Opportunities

- T001 and T002 (Phase 1): different apps
- T003 and T004 (Phase 1): different apps
- T005 and T006 (Phase 1): different apps
- T008 and T009 (Phase 2): different entity files
- T014 and T015 (Phase 2): different concerns in main.ts / app config
- T017, T018, T020 (Phase 3): different files in auth/
- T023, T024, T025 (Phase 3): different frontend files
- T027 and T028 (Phase 4): different utility files
- T033 and T034 (Phase 4): different frontend files
- T038, T039, T040 (Phase 5): different frontend files
- T044 (Phase 6): frontend, independent of backend T042/T043
- T048 (Phase 7): frontend, independent of backend T046/T047
- T051 and T052 (Phase 8): different files

---

## Parallel Execution Examples

### Phase 3 — US1 Backend can run in parallel with US1 Frontend setup:

```bash
# Parallel group A (backend auth infrastructure):
Task T017: "Create RegisterDto and LoginDto in apps/api/src/auth/dto/"
Task T018: "Implement JWT strategy in apps/api/src/auth/strategies/jwt.strategy.ts"
Task T020: "Create RolesGuard and @Roles decorator in apps/api/src/common/"

# Parallel group B (frontend scaffolding, after T023):
Task T024: "Create RegisterPage in apps/web/src/pages/Register.tsx"
Task T025: "Create LoginPage in apps/web/src/pages/Login.tsx"
```

### Phase 5 — US3 Frontend components all run in parallel:

```bash
Task T038: "Add getUrls() to apps/web/src/services/api.ts"
Task T039: "Create LinkRow component in apps/web/src/components/LinkRow.tsx"
Task T040: "Create StatsBadge component in apps/web/src/components/StatsBadge.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 + 2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational — CRITICAL, blocks everything
3. Complete Phase 3: US1 — registration and login end-to-end
4. Complete Phase 4: US2 — create short URL and public redirect
5. **STOP and VALIDATE**: Register → log in → create short URL → follow redirect → confirm count
6. Deploy or demo

### Incremental Delivery

1. Phase 1 + 2 → Foundation ready
2. Phase 3 (US1) → Identity system — test independently → deploy
3. Phase 4 (US2) → Core product value — test independently → deploy (MVP)
4. Phase 5 (US3) → Dashboard + stats — test independently → deploy
5. Phase 6 (US4) → Delete links — test independently → deploy
6. Phase 7 (US5) → Admin panel — test independently → deploy
7. Phase 8 → Polish + docker-compose

### Parallel Team Strategy

With two or more developers after Phase 2 completes:

- Developer A: US1 (auth) backend
- Developer B: US1 (auth) frontend scaffolding + api.ts
- After US1 merges:
  - Developer A: US2 backend (UrlsService, RedirectController)
  - Developer B: US2 frontend (LinkForm, Dashboard scaffold)

---

## Notes

- **[P]** tasks touch different files and have no dependencies on incomplete sibling tasks
- **[Story]** label maps each task to the user story it delivers
- Each user story phase ends with an independent test checkpoint
- No test tasks generated — tests were not requested in the specification
- Commit after each task or logical group to keep history granular
- `synchronize: true` for TypeORM is development-only; always `false` in production
- RedirectModule (GET /:code) must be registered **last** in AppModule imports to avoid shadowing named routes
- nanoid collision retry (max 3 attempts) is implemented inside UrlsService, not at the controller layer
