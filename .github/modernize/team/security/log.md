## [t20] Security audit — CORS, endpoint access, dependencies, data protection

- H2 console enabled globally is the most critical finding — it exposes full DB access with no auth
- All controllers consistently use `@Valid` on `@RequestBody` — good pattern adherence
- All JPQL queries are safe (no native SQL, no string interpolation)
- Angular frontend has no XSS-vulnerable patterns (no innerHTML, no DomSanitizer bypass)
- GlobalExceptionHandler is well-implemented but missing catch-all for unhandled exceptions
- Spring Boot 3.2.2 is ~6 months behind latest 3.2.x patch — should update
- springdoc 2.3.0 is behind latest 2.x — Swagger UI has had XSS CVEs
- PII (PESEL, email, phone) exposed on bulk GET /api/clients — acknowledged risk given no-auth scope
- CORS is hardcoded to localhost:4200 — needs externalization for production
- No CSRF filter active, but low practical risk since JSON API with no cookie-based sessions
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]
