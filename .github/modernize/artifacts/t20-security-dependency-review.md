# t20 — Dependency Vulnerability Review

## Backend (pom.xml)

| Dependency | Version | Status | Notes |
|------------|---------|--------|-------|
| spring-boot-starter-parent | 3.2.2 | ⚠️ PATCH BEHIND | 3.2.x latest is 3.2.12+ (Jan 2025). Spring Boot 3.2.2 (Feb 2024) may have patched CVEs in later 3.2.x releases. Recommend updating to latest 3.2.x patch. |
| spring-boot-starter-data-jpa | (managed) | OK | Inherits from parent |
| spring-boot-starter-web | (managed) | OK | Inherits from parent |
| spring-boot-starter-validation | (managed) | OK | Inherits from parent |
| spring-boot-starter-test | (managed) | OK | Test scope only |
| jackson-databind | (managed) | OK | Managed by Spring Boot BOM |
| liquibase-core | (managed) | OK | Managed by Spring Boot BOM |
| postgresql | (managed) | OK | Runtime dependency, managed by BOM |
| h2 | (managed) | OK | Runtime scope — see SEC-01 for console exposure |
| lombok | (managed) | OK | Compile-time only (provided scope) |
| jcalendar | 1.4 | ⚠️ LEGACY | Last updated 2008. Only used by Swing UI. Not a security risk since it's not used in web mode, but adds unnecessary attack surface to the classpath. |
| springdoc-openapi-starter-webmvc-ui | 2.3.0 | ⚠️ PATCH BEHIND | Latest 2.x is 2.8.x+. Contains Swagger UI which has had XSS CVEs in older versions. Recommend updating. |

### Recommendations (backend)
1. **Update Spring Boot parent** to latest 3.2.x patch release (or migrate to 3.3.x/3.4.x)
2. **Update springdoc** to latest 2.x — Swagger UI has had XSS vulnerabilities in older versions
3. **Consider excluding jcalendar** from the web profile if possible (it's only needed for Swing UI)
4. Run `mvn dependency:tree` and cross-reference with NIST NVD or `mvn org.owasp:dependency-check-maven:check` for a comprehensive CVE scan

---

## Frontend (reservation-web/package.json)

| Dependency | Version | Status | Notes |
|------------|---------|--------|-------|
| @angular/* | ^17.3.0 | ⚠️ BEHIND | Angular 17.3.x EOL is likely past. Latest Angular 17 patch should be applied. Angular 18/19 available but not required. |
| @angular/material | ^17.3.10 | OK | Latest 17.x patch |
| @angular/cdk | ^17.3.10 | OK | Latest 17.x patch |
| rxjs | ~7.8.0 | OK | Stable, no known CVEs |
| tslib | ^2.3.0 | OK | Runtime helper, no security surface |
| zone.js | ~0.14.3 | OK | Required by Angular |
| typescript | ~5.4.2 | OK | Dev dependency only |
| karma | ~6.4.0 | OK | Dev/test only |
| jasmine-core | ~5.1.0 | OK | Dev/test only |

### Recommendations (frontend)
1. Run `npm audit` in `reservation-web/` for a comprehensive vulnerability scan
2. Update Angular packages to latest 17.x patch
3. Consider adding `npm audit --audit-level=high` to CI pipeline

---

## Dependency Check Automation

Neither the Maven build nor the Angular build includes automated vulnerability scanning. Recommend adding:

**Backend**: OWASP Dependency Check Maven plugin
```xml
<plugin>
    <groupId>org.owasp</groupId>
    <artifactId>dependency-check-maven</artifactId>
    <version>10.0.3</version>
</plugin>
```

**Frontend**: `npm audit` in CI pipeline, or integrate Snyk / Dependabot.
