# t5 — REST API + Angular Architecture Design

## Summary
Complete technical blueprint for the Swing-to-Angular rewrite. Defines 32 REST endpoints across 11 controllers (+ 1 reports controller), request/response DTO contracts, Angular 17 standalone-component architecture with lazy-loaded feature modules, and integration patterns. Covers all 56 requirements (REQ-001 through REQ-056).

## Deliverables
- [t5-architect-api-contracts.md](./t5-architect-api-contracts.md) — REST API endpoint catalog with HTTP methods, URLs, request/response DTOs, status codes, and validation rules
- [t5-architect-angular-architecture.md](./t5-architect-angular-architecture.md) — Angular project structure, module/component design, routing, services, shared patterns
- [t5-architect-dto-catalog.md](./t5-architect-dto-catalog.md) — Complete DTO type definitions (Java request/response + TypeScript interfaces)
- [t5-architect-integration.md](./t5-architect-integration.md) — Backend-frontend integration: CORS, error handling, date serialization, OpenAPI, dev proxy

## Key Architecture Decisions
1. **Angular Material** for UI components (data tables, dialogs, form fields, date pickers) — mature, well-documented, matches Material Design aesthetic
2. **Standalone components** (Angular 17) — no NgModules, simpler dependency graph
3. **Reactive forms** — programmatic validation matching existing backend validators
4. **Dialog-based add forms** — preserves Swing modal pattern, uses `MatDialog`
5. **springdoc-openapi** — auto-generated API docs from controller annotations
6. **No authentication** — per constitution, out of scope for functional parity (noted as future enhancement)
