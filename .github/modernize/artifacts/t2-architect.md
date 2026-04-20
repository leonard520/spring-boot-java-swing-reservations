# t2 — Codebase Architecture Analysis

## Summary
Comprehensive analysis of the Spring Boot 3.2.2 + Java Swing reservation management system. 11 domain entities, 76 UI classes, 67 domain classes, zero test coverage. Clean service/repository layering in the domain but tight UI-entity coupling in the Swing layer. Overall migration risk: MEDIUM-HIGH.

## Deliverables
- [t2-architect-project-structure.md](./t2-architect-project-structure.md) — project layout, layers, file counts, entry points
- [t2-architect-tech-stack.md](./t2-architect-tech-stack.md) — frameworks, dependencies, versions
- [t2-architect-data-model.md](./t2-architect-data-model.md) — all 12 JPA entities with fields, relationships, schema details
- [t2-architect-architecture-summary.md](./t2-architect-architecture-summary.md) — patterns, coupling, inter-module dependencies
- [t2-architect-migration-risks.md](./t2-architect-migration-risks.md) — per-module risk ratings, extraction concerns
- [t2-architect-infrastructure.md](./t2-architect-infrastructure.md) — database, Docker, CI/CD, test coverage
- [t2-architect-ui-components.md](./t2-architect-ui-components.md) — Swing UI patterns, navigation, form handling, validation display
