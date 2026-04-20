# Infrastructure, Deployment & Test Coverage

## Database

| Property | Value |
|----------|-------|
| Production DB | PostgreSQL 16.1 (Docker container `reservations-db`) |
| Dev/CI DB | H2 in-memory (PostgreSQL compatibility mode) |
| Port | 5555 (mapped to container 5432) |
| Database name | reservations |
| Credentials | reservations_user / reservations_psw (hardcoded in docker-compose.yml) |
| Connection pool | HikariCP (Spring Boot default, 10 connections) |
| Schema management | Liquibase 4.x (XML changelogs) |
| DDL strategy | `validate` — Liquibase owns schema; Hibernate validates at startup |
| H2 console | Enabled at `/h2-console` |

## Schema Management

Liquibase master changelog orchestrates:
1. `schema/liquibase-changelog-schema.xml` — 11 tables, sequences, indexes, FKs
2. `functions/liquibase-changelog-functions.xml` — PostgreSQL triggers for history tables
3. `views/liquibase-changelog-views.xml` — 3 read-only aggregation views
4. `data/test/liquibase-changelog-test-data.xml` — 11 CSV files (context: `test-data`)

## External Dependencies

**None.** No payment gateway, email service, OAuth provider, message queue, cache, or external API integrations. All data is local.

## Docker

```yaml
# docker-compose.yml — single service
reservations-db:
  image: postgres:16.1
  ports: 5555:5432
  environment:
    POSTGRES_DB: reservations
    POSTGRES_USER: reservations_user
    POSTGRES_PASSWORD: reservations_psw
  restart: unless-stopped
```

**Limitations**: No volume persistence (data lost on restart), no health check, hardcoded credentials, no frontend service.

## CI/CD

Two GitHub Actions workflows:

| Workflow | Trigger | Steps |
|----------|---------|-------|
| maven.yml | push/PR to master | Checkout → JDK 17 (Temurin) → Maven cache → `mvn -B package` |
| docker-image.yml | push/PR to master | Checkout → `docker-compose build` |

No test execution (no tests exist). No deployment pipeline.

## Test Coverage: ZERO

| Metric | Status |
|--------|--------|
| src/test/ directory | Does not exist |
| Test dependencies | None in pom.xml |
| Unit tests | 0 |
| Integration tests | 0 |
| E2E tests | 0 |
| Code coverage tool | Not configured |

### Missing test dependencies
- spring-boot-starter-test (JUnit 5, Mockito, AssertJ)
- Testcontainers
- REST Assured
- Playwright

### Test data available
Liquibase loads 11 CSV files on startup (context: `test-data`), providing seed data for all entities. This data can be leveraged for integration tests.

## Environment Configuration

Single `application.yml` — no environment-specific profiles (`application-prod.yml`, `application-test.yml` do not exist). Production deployment is undocumented.
