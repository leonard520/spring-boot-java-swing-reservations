# t20 — Security Audit: CORS, Endpoint Access, Dependencies, Data Protection

## Summary

Audited the full backend REST API (11 controllers, 12 request DTOs, CORS config, exception handler) and Angular 17 frontend (interceptor, templates, dependencies). Found **1 HIGH**, **3 MEDIUM**, **3 LOW**, and **2 INFO** findings. No critical vulnerabilities. The most urgent issue is the H2 database console exposed without authentication.

## Deliverables

- [t20-security-findings.md](./t20-security-findings.md) — detailed findings with severity, evidence, and remediation ownership
- [t20-security-dependency-review.md](./t20-security-dependency-review.md) — backend (pom.xml) and frontend (package.json) dependency analysis

## Finding Summary

| # | Severity | Category | Finding | Owner |
|---|----------|----------|---------|-------|
| SEC-01 | HIGH | Endpoint Access | H2 console enabled with no auth | backend |
| SEC-02 | MEDIUM | CORS | Hardcoded dev-only origin, missing PUT method, `allowedHeaders(*)` | backend |
| SEC-03 | MEDIUM | Data Protection | PII (PESEL, email, phone) exposed in bulk GET with no access control | backend (future) |
| SEC-04 | MEDIUM | Endpoint Access | Swagger UI / OpenAPI docs accessible without restriction | backend |
| SEC-05 | LOW | Input Validation | `ReservationStatusRequest.status` missing `@Size` constraint | backend |
| SEC-06 | LOW | Input Validation | `ClientRequest.email` missing `@Email` format validation | backend |
| SEC-07 | LOW | Error Handling | No catch-all exception handler — default Spring errors may leak info | backend |
| SEC-08 | INFO | CSRF | No CSRF protection (Spring Security absent) — low practical risk for JSON API | backend (future) |
| SEC-09 | INFO | SQL Injection | All queries safe — JPQL only, no native SQL or string concatenation | — |
