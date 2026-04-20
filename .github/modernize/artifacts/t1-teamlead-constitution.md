<!--
Sync Impact Report
- Version change: N/A → 1.0.0
- Modified principles: N/A (initial creation)
- Added sections: Migration Mode, Core Principles (7), Target Technology Stack, Development Workflow, Quality Gates, Governance
- Removed sections: N/A
- Templates requiring updates:
  - skills/creating-implementation-plan/templates/plan-template.md ✅ aligned (has Constitution Check section)
  - skills/feature-inventory/templates/spec-template.md ✅ aligned (governed-by reference)
- Follow-up TODOs: none
-->

# Reservations Web Migration Constitution

## Migration Mode

**Mode**: REWRITE

**Justification**: The existing application is a Java Swing desktop GUI tightly coupled to Spring Boot services via direct method calls. The target is an Angular single-page application with a REST API backend. The UI technology, interaction model, and delivery mechanism are fundamentally different — no in-place upgrade path exists. A fresh `reservation-web/` project with business logic extraction is the only viable approach.

## Core Principles

### I. Functional Equivalence First

Every feature visible to the end user in the Swing application MUST have a corresponding feature in the Angular application before the migration is considered complete. No feature may be dropped without explicit user approval. The feature inventory (produced by PM) is the single source of truth for completeness checks.

### II. Clean API Boundary

The Spring Boot backend MUST expose domain operations exclusively through REST endpoints. Angular communicates with the backend only via HTTP/JSON — no shared Java types, no RMI, no direct service injection. API contracts MUST be defined before frontend implementation begins. The existing JPA entities and repository layer are reused; only the UI layer and its direct call sites are replaced.

### III. Domain Module Preservation

The six domain modules (`address`, `client`, `payment`, `rate`, `reservation`, `room`) MUST map 1:1 to backend controller/service packages and to Angular feature modules. No domain logic may be merged or split without architect approval. This ensures traceability from legacy code to new code.

### IV. Separation of Concerns

Backend owns: persistence, validation, business rules, transaction management.
Frontend owns: routing, component rendering, form UX, client-side validation (duplicated only for UX — backend validation remains authoritative).
No business logic in Angular services — they are HTTP clients only.

### V. Incremental Verification

Each vertical slice (one domain module end-to-end: entity → repository → service → controller → Angular module) MUST be independently buildable and testable. Integration tests at the API layer and E2E tests at the browser layer are required per module before the module is considered done.

### VI. Shared Database, No Schema Changes

The existing Liquibase-managed schema is the single source of truth for the data model. The Angular rewrite MUST NOT require any database schema changes. If a schema change is discovered as necessary, it MUST be escalated to the coordinator before proceeding. The H2 in-memory configuration (PostgreSQL compatibility mode) remains the default for local development and CI.

### VII. No Legacy UI Dependency

The new `reservation-web/` project MUST NOT import, reference, or depend on any Swing class (`javax.swing.*`, `com.toedter.jcalendar.*`) or any class from the existing `ui/`, `util/border/`, `util/ui/`, or `util/notification/` packages. If a utility is needed, it MUST be reimplemented or replaced with an Angular/TypeScript equivalent.

## Target Technology Stack

| Component | Target | Notes |
|-----------|--------|-------|
| JDK | 17 | Matches existing project |
| Backend Framework | Spring Boot 3.2.x | Reuse existing version; add `spring-boot-starter-web` |
| ORM | Spring Data JPA + Hibernate | Existing — no changes |
| Database | PostgreSQL 16 (prod) / H2 (dev/CI) | Existing — no changes |
| Schema Management | Liquibase | Existing changelogs reused as-is |
| Frontend Framework | Angular 17+ (latest stable) | Standalone components, Angular CLI |
| Frontend Language | TypeScript (strict mode) | `strict: true` in tsconfig |
| CSS Framework | Angular Material or PrimeNG | Architect decides in t5 |
| Build Tool (backend) | Maven 3.9.x | Existing wrapper (`mvnw`) |
| Build Tool (frontend) | Angular CLI + npm | Standard `ng build` / `ng serve` |
| API Documentation | OpenAPI 3.0 / springdoc | Auto-generated from controllers |
| E2E Testing | Playwright | Browser-tier validation |
| API Testing | Spring MockMvc + REST Assured | Integration-tier validation |
| Containerization | Docker Compose | Extend existing `docker-compose.yml` |

## Development Workflow

### Project Structure

```
spring-boot-java-swing-reservations/   ← existing repo root
├── src/                               ← existing backend (add REST controllers)
│   └── main/java/com/danielmichalski/reservations/
│       ├── domain/                    ← existing domain (untouched)
│       ├── web/                       ← NEW: REST controllers + DTOs
│       └── ...
├── reservation-web/                   ← NEW: Angular project (ng new)
│   ├── src/app/
│   │   ├── core/                      ← auth, interceptors, guards
│   │   ├── shared/                    ← reusable components, pipes
│   │   └── features/                  ← one module per domain
│   │       ├── address/
│   │       ├── client/
│   │       ├── payment/
│   │       ├── rate/
│   │       ├── reservation/
│   │       └── room/
│   └── ...
├── docker-compose.yml                 ← extended with frontend service
└── pom.xml                            ← unchanged
```

### Naming Conventions

- **REST endpoints**: `/api/<domain-plural>` (e.g., `/api/clients`, `/api/reservations`)
- **DTOs**: `<Entity>Request`, `<Entity>Response` in `web/<domain>/dto/` package
- **Angular services**: `<domain>.service.ts` (e.g., `client.service.ts`)
- **Angular components**: `<domain>-<view>.component.ts` (e.g., `client-list.component.ts`)
- **Angular feature modules**: `features/<domain>/` directory with lazy-loaded routes

### API Design Rules

- All endpoints return JSON; use standard HTTP status codes (200, 201, 400, 404, 409, 500)
- Collection endpoints support pagination (`page`, `size` query params)
- Validation errors return 400 with a structured error body: `{ "errors": [{ "field": "...", "message": "..." }] }`
- IDs in URLs are `Long` path variables matching existing JPA entity IDs

## Quality Gates

All quality gates are owned by the teamlead role and produce binary PASS/FAIL verdicts.

1. **Spec Quality Gate**: Feature inventory covers all Swing UI screens and user flows
2. **Plan Quality Gate**: Implementation plan traces every REQ to at least one task; testing strategy is complete
3. **Completeness Gate**: Every REQ has passing tests; no regressions in backend; all E2E journeys green

## Governance

- This constitution supersedes all ad-hoc decisions. Any role may propose amendments by notifying the teamlead.
- Amendments require: (1) written justification, (2) teamlead approval, (3) version bump per semver rules.
- All implementation tasks MUST reference this constitution. Reviewers MUST verify compliance.
- Constitution violations discovered during quality gates are classified as CRITICAL findings.

**Version**: 1.0.0 | **Ratified**: 2026-04-19 | **Last Amended**: 2026-04-19
