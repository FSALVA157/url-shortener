# Feature Specification: URL Shortener with User Authentication

**Feature Branch**: `001-url-shortener-auth`
**Created**: 2026-05-04
**Status**: Draft
**Input**: User description: "A URL shortener with user authentication. Users can register and log in. Each user can create short URLs and view only their own links with stats (click count, creation date). Redirects are public. Features: registration, login, create short URL, optional custom short code, optional expiration date, dashboard listing own URLs with stats, delete own URLs."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - User Registration and Login (Priority: P1)

A new visitor wants to use the URL shortener. They register for an account with an email address and password, then log in to access their personal space. Authenticated access is required to manage links.

**Why this priority**: Without an account system, no other user-specific feature (ownership, personal dashboard) is possible. This is the prerequisite for all other stories.

**Independent Test**: Can be fully tested by creating a new account, logging in, and verifying that protected areas are accessible only with valid credentials. Delivers value as a standalone identity system.

**Acceptance Scenarios**:

1. **Given** a visitor with no account, **When** they provide a valid email and password and register, **Then** an account is created and they can immediately log in.
2. **Given** a registered user, **When** they provide correct credentials and log in, **Then** they receive an authenticated session that grants access to protected features.
3. **Given** an unauthenticated visitor, **When** they attempt to access protected areas (dashboard, link management), **Then** they are denied and directed to the login page.
4. **Given** a registered user, **When** they provide an incorrect password, **Then** login is rejected with a clear error message.
5. **Given** a visitor, **When** they try to register with an email address already associated with an existing account, **Then** registration is rejected with a clear error.

---

### User Story 2 - Create Short URL (Priority: P2)

An authenticated user wants to shorten a long destination URL. They submit the URL and optionally provide a custom short code and/or an expiration date. Anyone — logged in or not — can use the resulting short link.

**Why this priority**: Creating short URLs is the core product value. Without this the platform is an identity system with no utility.

**Independent Test**: Can be tested by an authenticated user submitting a long URL and receiving a short URL that successfully redirects any visitor to the destination.

**Acceptance Scenarios**:

1. **Given** an authenticated user, **When** they submit a valid destination URL without a custom code, **Then** a unique short code is assigned and a working short URL is returned.
2. **Given** an authenticated user, **When** they submit a destination URL with an available custom short code, **Then** the short URL uses exactly that code.
3. **Given** an authenticated user, **When** they submit a custom short code already in use, **Then** the request is rejected with a clear error indicating the code is unavailable.
4. **Given** an authenticated user, **When** they set an expiration date on a short URL, **Then** the link stops redirecting after that date.
5. **Given** any visitor (authenticated or not), **When** they access a valid, non-expired short code, **Then** they are immediately redirected to the original destination URL.
6. **Given** any visitor, **When** they access an expired or non-existent short code, **Then** they see an error page indicating the link is unavailable.

---

### User Story 3 - Personal Dashboard with Link Statistics (Priority: P3)

An authenticated user wants to see all the short URLs they own along with usage statistics. They can view the click count and creation date for each link.

**Why this priority**: Link performance visibility is a key value-add. It builds on US1 and US2 being functional.

**Independent Test**: Can be tested by creating several links, accessing some of them, then navigating to the dashboard and verifying each link shows the correct click count and creation date.

**Acceptance Scenarios**:

1. **Given** an authenticated user, **When** they open their dashboard, **Then** they see only their own short URLs — no links belonging to other users appear.
2. **Given** a short URL has been accessed N times, **When** the owner views their dashboard, **Then** the click count for that link shows N.
3. **Given** an authenticated user with multiple links, **When** they view the dashboard, **Then** each link displays its destination URL, short code, creation date, and current click count.

---

### User Story 4 - Delete Own Short URL (Priority: P4)

An authenticated user wants to permanently remove one of their own short URLs. After deletion the short code no longer redirects to any destination.

**Why this priority**: Basic link lifecycle management — completes the core set of link operations. Depends on US2 and US3.

**Independent Test**: Can be tested by creating a link, deleting it from the dashboard, and confirming the short code returns an error page on access.

**Acceptance Scenarios**:

1. **Given** an authenticated user, **When** they delete one of their own links, **Then** the link is removed from their dashboard and the short code no longer redirects.
2. **Given** an authenticated user, **When** they attempt to delete a link belonging to another user, **Then** the request is rejected and no data is changed.

---

### User Story 5 - Admin Dashboard (Priority: P5)

A user with admin role wants to see all short URLs created by all users on the platform, for moderation and oversight purposes.

**Acceptance Scenarios**:

1. **Given** an admin user, **When** they access the admin dashboard, **Then** they see all short URLs from all users including owner email, short code, destination URL, creation date, and click count.
2. **Given** a regular user, **When** they attempt to access the admin dashboard, **Then** they are denied access.
3. **Given** an admin user, **When** they delete any short URL, **Then** the link is removed regardless of ownership.

---

### Edge Cases

- What happens when a user submits a malformed or non-navigable destination URL?
- How does the system handle two users simultaneously claiming the same custom short code?
- What happens when a short URL expires during an in-flight redirect request?
- What happens when a user's session expires while they are viewing the dashboard?
- What happens when a custom short code matches a reserved system route (e.g., "login", "dashboard")?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow visitors to register for an account using a unique email address and a password.
- **FR-002**: System MUST reject registration attempts where the email address is already associated with an existing account.
- **FR-003**: System MUST allow registered users to log in and receive an authenticated session.
- **FR-004**: System MUST store passwords in a non-reversible hashed form; plaintext passwords must never be persisted.
- **FR-005**: Authenticated sessions MUST expire after a reasonable idle period; expired sessions must deny access to protected resources.
- **FR-006**: System MUST allow authenticated users to create a short URL from a destination URL.
- **FR-007**: System MUST assign a unique short code to each created URL when no custom code is provided.
- **FR-008**: System MUST allow authenticated users to optionally specify a custom short code when creating a short URL.
- **FR-009**: System MUST reject custom short codes that are already in use or that conflict with reserved system paths.
- **FR-010**: System MUST allow authenticated users to optionally set an expiration date on a short URL at creation time.
- **FR-011**: System MUST redirect any visitor (authenticated or not) who accesses a valid, non-expired short code to the destination URL.
- **FR-012**: System MUST increment a click counter each time a short URL is successfully accessed via redirect.
- **FR-013**: System MUST serve an error page when a short code does not exist or has expired.
- **FR-014**: System MUST allow authenticated users to view their own short URLs, showing for each: short code, destination URL, creation date, and click count.
- **FR-015**: System MUST ensure users can only view their own links; cross-user link visibility is not permitted.
- **FR-016**: System MUST allow authenticated users to delete their own short URLs.
- **FR-017**: System MUST prevent authenticated users from deleting short URLs that belong to other users.
- **FR-018**: System MUST support an admin role. Admin users can view all short URLs across all accounts.
- **FR-019**: Admin users MUST be able to delete any short URL regardless of ownership.
- **FR-020**: Admin role MUST be assigned manually at the database level; no self-registration as admin is permitted.

### Key Entities

- **User**: Represents a registered account. Has a unique email address, a hashed password, and a creation timestamp. One user owns many short URLs.
- **Short URL**: Represents a mapping from a unique short code to a destination URL. Belongs to exactly one user. Has a creation date, an optional expiration date, and a total click count.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user can complete registration and create their first short URL in under 3 minutes.
- **SC-002**: Redirect requests resolve to the destination in under 500 milliseconds under normal load.
- **SC-003**: Click counts shown on the dashboard match the actual number of successful redirects for each link.
- **SC-004**: 100% of short URLs honour their expiration dates — no expired link successfully redirects after its expiration time has passed.
- **SC-005**: Users can only view and delete their own links; no cross-user data access is achievable through any part of the application.
- **SC-006**: The dashboard loads and displays a user's full link list with statistics in under 2 seconds.
- **SC-007**: Auto-generated short codes are unique; no two active links share the same short code at any point in time.

## Assumptions

- Short codes are case-sensitive ("Abc" and "abc" are treated as different codes).
- Auto-generated short codes are random alphanumeric strings of at least 6 characters to minimise collision risk.
- Reserved short codes that match application routes (e.g., "login", "register", "dashboard") are blocked from use as custom codes.
- Email addresses must be unique per account; duplicate registration with the same email is rejected.
- All redirect links are publicly accessible without authentication; login is required only to create, view, or delete links.
- The system is a single-tenant web application with no multi-organisation or team-sharing support in this version.
- Email verification on registration is out of scope for this version.
- Password reset / forgot-password flow is out of scope for this version.
- Click counting tracks total hits, not unique visitors.
- Technology choices (backend framework, database, frontend library, authentication library, deployment platform) have been pre-selected by the team and are treated as fixed implementation constraints outside the scope of this specification.
- Admin role exists but is assigned manually at database level. Admin users can view and delete all links across all accounts.