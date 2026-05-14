<!--
SYNC IMPACT REPORT
==================
Version change: [TEMPLATE] → 1.0.0
Modified principles: N/A (initial population from template)
Added sections:
  - Core Principles (5 principles defined)
  - Technology Stack & Constraints
  - Development Workflow
  - Governance
Removed sections: none
Templates updated:
  - .specify/templates/plan-template.md ✅ (Constitution Check gates align)
  - .specify/templates/spec-template.md ✅ (scope/requirements sections compatible)
  - .specify/templates/tasks-template.md ✅ (task structure reflects principles)
Deferred TODOs: none
-->

# URL Shortener Constitution

## Core Principles

### I. Monorepo Architecture

All services — backend API and frontend web application — MUST live in a single
repository under the `apps/` directory. Each service occupies its own subdirectory
(`apps/api/`, `apps/web/`) and MUST be independently runnable and testable.

**Rationale**: A monorepo enables atomic cross-service changes, unified CI, and
shared tooling without the overhead of separate repository coordination.

### II. API-First Design

The backend API (`apps/api/`) is the authoritative source of truth for all business
logic and data. The frontend (`apps/web/`) MUST consume only defined API contracts.
No business logic is allowed in the frontend layer.

**Rationale**: Enforces a clean separation of concerns, simplifies future client
additions (mobile, CLI), and keeps the API independently testable.

### III. Testing (Recommended)

Testing is encouraged but not mandatory for this project:
- Unit tests are recommended for critical backend logic (auth, URL validation).
- Contract tests are optional but valuable for API endpoints.
- Frontend unit tests are optional.

**Rationale**: This is a personal learning project. Pragmatism takes priority over strict TDD methodology.

### IV. Security by Default

Every feature MUST address security at the design stage — not as an afterthought:
- All URL inputs MUST be validated and sanitized before storage or redirect.
- Rate limiting MUST be applied to URL creation and redirect endpoints.
- Short codes MUST be generated using a cryptographically unpredictable method.
- No open redirects to arbitrary external URLs without validation policy.

**Rationale**: URL shorteners are high-value attack surfaces (phishing, spam,
open redirect abuse). Security cannot be retrofitted cheaply.

### V. Simplicity & YAGNI

Implement the simplest solution that satisfies the current requirement.
- No abstractions beyond what the present feature demands.
- Three similar lines of code are preferable to a premature abstraction.
- Performance optimizations MUST be backed by measurement, not anticipation.
- Feature flags and backwards-compatibility shims are prohibited unless explicitly
  required by a stated constraint.

**Rationale**: Premature complexity is the primary source of maintenance burden
in small-to-medium web services.

### VI. Deployment & Infrastructure

- **VPS**: Hostinger VPS gestionado con Coolify
- **Frontend**: `s.fsalva157.dev` — React + Vite, servido con Nginx
- **Backend**: `s-api.fsalva157.dev` — NestJS, puerto 3000
- **Base de datos**: PostgreSQL en contenedor Docker interno, sin exposición pública
- **Build**: Nixpacks via Coolify, rama `main` → deploy automático
- **Monorepo**: `apps/api` (NestJS) y `apps/web` (React)

### VII. Tech Stack (NON-NEGOTIABLE)

- Backend: NestJS + TypeScript + PostgreSQL
- Frontend: React puro + Vite (sin Next.js, sin frameworks adicionales)
- ORM: TypeORM o Prisma (decidir en plan)
- Contenedores: Docker gestionado por Coolify

## Technology Stack & Constraints

The monorepo contains two services that MUST adhere to their designated roles:

- **`apps/api/`** — Backend REST API. Responsible for URL creation, validation,
  storage, and redirect resolution. Technology choice to be documented in the
  first feature plan.
- **`apps/web/`** — Frontend web application. Responsible for the user interface.
  Communicates exclusively through the API.

Cross-cutting constraints:
- All services MUST be containerisable (Docker-ready).
- Environment configuration MUST be externalised (no hardcoded secrets or URLs).
- The repository MUST include a README at the root documenting how to run the
  full stack locally.

## Development Workflow

- Feature work begins with a specification (`/speckit-specify`) on a dedicated
  feature branch created by `/speckit-git-feature`.
- Implementation is guided by a plan (`/speckit-plan`) and task list
  (`/speckit-tasks`) derived from the spec.
- Every PR MUST pass the Constitution Check defined in the plan template before
  merge.
- Code review is required for all changes to `apps/api/` and `apps/web/`.
- Commits MUST be atomic and scoped to a single logical change.
- The `main` branch MUST remain in a deployable state at all times.

## Governance

This constitution supersedes all other practices and informal agreements for
this project. Any amendment MUST:

1. Update this document with a clear rationale for the change.
2. Increment the version number following semantic versioning:
   - **MAJOR**: Backward-incompatible removal or redefinition of a principle.
   - **MINOR**: New principle or section added, or material guidance expansion.
   - **PATCH**: Clarification, wording fix, or non-semantic refinement.
3. Record the amendment date in `Last Amended`.
4. Propagate changes to affected templates (plan, spec, tasks) as noted in the
   Sync Impact Report comment at the top of this file.

All PRs and code reviews MUST verify compliance with the principles above.
Complexity violations require explicit justification in the plan's Complexity
Tracking table.

**Version**: 1.0.0 | **Ratified**: 2026-05-04 | **Last Amended**: 2026-05-04
