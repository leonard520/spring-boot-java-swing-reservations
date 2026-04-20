# Tech Stack

## Runtime

| Component | Version | Notes |
|-----------|---------|-------|
| Java | 17 | LTS, configured via `<release>17</release>` |
| Spring Boot | 3.2.2 | Parent POM |
| Maven | 3.9.6 | Via Maven Wrapper (`mvnw`) |

## Dependencies

### Compile Scope

| GroupId | ArtifactId | Version | Purpose |
|---------|-----------|---------|---------|
| org.springframework.boot | spring-boot-starter-data-jpa | 3.2.2 (managed) | ORM: Spring Data JPA + Hibernate 6.x |
| com.fasterxml.jackson.core | jackson-databind | 3.2.2 (managed) | JSON serialization (unused in current Swing app) |
| com.toedter | jcalendar | 1.4 (explicit) | Swing date picker component — **unmaintained** |

### Runtime Scope

| GroupId | ArtifactId | Version | Purpose |
|---------|-----------|---------|---------|
| org.postgresql | postgresql | 3.2.2 (managed) | PostgreSQL JDBC driver |
| com.h2database | h2 | 3.2.2 (managed) | In-memory dev/test database |
| org.liquibase | liquibase-core | 3.2.2 (managed) | Database schema migration |

### Provided Scope

| GroupId | ArtifactId | Version | Purpose |
|---------|-----------|---------|---------|
| org.projectlombok | lombok | 3.2.2 (managed) | Annotation-based code generation |

## Build Plugins

| Plugin | Version | Purpose |
|--------|---------|---------|
| spring-boot-maven-plugin | 3.2.2 (managed) | Executable JAR packaging |
| maven-compiler-plugin | 3.12.1 | Java 17 compilation |
| maven-checkstyle-plugin | 3.3.1 | Code style enforcement |
| maven-pmd-plugin | 3.21.2 | Static analysis |

## Unused Properties

- `hibernate.types.60.version: 2.21.1` — defined in pom.xml but not referenced by any dependency

## Framework Features in Use

| Framework | Features Used |
|-----------|--------------|
| Spring Boot | DI (constructor injection), auto-configuration, @PostConstruct lifecycle |
| Spring Data JPA | JpaRepository CRUD, one custom JPQL query |
| Hibernate | Entity mapping, @ManyToOne, @EmbeddedId, @MappedSuperclass |
| Liquibase | XML changelogs, CSV data loading, context-based activation |
| Lombok | @Getter, @AllArgsConstructor, @NoArgsConstructor, @Data |
| Swing | JFrame, JDialog, JTable, JComboBox, JTextField, GridLayout, BorderLayout |

## API Annotations (Jakarta)

The project uses `jakarta.persistence.*` (not `javax.persistence.*`), confirming Spring Boot 3.x / Jakarta EE 10 alignment.

## Deprecated / End-of-Life

| Component | Status | Impact |
|-----------|--------|--------|
| Java Swing | Legacy (not deprecated, but no new development) | Full UI rewrite required |
| jcalendar 1.4 | Unmaintained (last release years ago) | Replaced by Angular date picker |
| All other deps | Current and maintained | No migration blockers |
