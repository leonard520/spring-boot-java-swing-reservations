# Project Structure

## Project Classification

**Type**: Desktop / Fullstack (Desktop Application with Backend)
**Framework**: Spring Boot 3.2.2 with Java Swing
**Architecture Pattern**: Layered (UI / Service / Repository with Domain-Driven Design)
**Build Tool**: Maven 3.9.6 (via wrapper)
**Java Version**: 17
**Database**: PostgreSQL 16.1 (primary), H2 (in-memory for development)

## Overview

Hotel/accommodation reservation management system. Spring Boot provides DI, JPA, and Liquibase; Swing provides the desktop GUI. No REST API exists — the UI calls services directly via Spring bean injection.

## Layer Architecture

```
Application.java (Entry Point)
    ↓
UI Layer (Swing: 76 classes)
    ├── MainMenu (2 classes) — top-level navigation
    ├── Forms (64 classes) — 11 domain CRUD interfaces
    ├── Reports (10 classes) — 3 statistical views
    └── Shared (3 classes) — base controller + model abstractions
    ↓
Domain Layer (67 classes)
    ├── Entities (14 JPA-annotated classes)
    ├── Repositories (11 Spring Data JPA interfaces)
    ├── Services (22: 11 interfaces + 11 implementations)
    ├── Validators (11 classes extending ValidationSupport)
    └── DTOs (3 report projection records)
    ↓
Commons Layer (7 classes)
    ├── BaseEntity (@MappedSuperclass, provides Long id)
    ├── Validation Framework (Validator<K> interface + ValidationSupport)
    └── Date/Time Services (2 interfaces + 2 implementations)
    ↓
Util Layer (7 classes)
    ├── @TransactionalWrite / @TransactionalReadOnly annotations
    ├── Swing borders, L&F, notifications
    └── i18n constants (EN + PL)
    ↓
Database (Liquibase)
    ├── Schema: 11 tables + sequences + indexes + FK constraints
    ├── Functions: PostgreSQL triggers for history tables
    ├── Views: 3 read-only aggregation views
    └── Test Data: 11 CSV files
```

## Entry Point

**Application.java** → sets system L&F → creates Spring context (headless=false) → `MainMenuController.prepareAndOpenFrame()` on EDT

## Functional Domains

| # | Domain | Entity Count | UI Forms | Reports | Description |
|---|--------|-------------|----------|---------|-------------|
| 1 | Address | 1 | 5 classes | — | Physical addresses (street, city, postal code) |
| 2 | Client | 1 | 7 classes | 1 (reservation count) | Customers (name, PESEL, phone, email → address) |
| 3 | Payment | 1 | 7 classes | — | Payment records (amount, date → payment method) |
| 4 | PaymentMethod | 1 | 7 classes | 1 (method count) | Payment types (debit, credit, cash) |
| 5 | Reservation | 1 | 7 classes | — | Bookings (dates, amount → status, payment, client) |
| 6 | ReservationStatus | 1 | 4 classes | — | Booking states (New, Finished, Canceled) |
| 7 | Rate | 1 | 7 classes | — | Room pricing (default rate → room, room type) |
| 8 | Room | 1 | 7 classes | — | Physical rooms (numberOfPeople, description → status) |
| 9 | RoomType | 1 | 7 classes | — | Room categories (description, multiplier) |
| 10 | RoomStatus | 1 | 7 classes | 1 (status count) | Room states (Empty, Not empty, Reserved) |
| 11 | RoomXReservation | 2 (entity + PK) | 7 classes | — | Room↔Reservation many-to-many junction |

## File Counts

| Layer | Classes |
|-------|---------|
| Application entry | 1 |
| UI Layer | 76 |
| Domain Layer | 67 |
| Commons Layer | 7 |
| Util Layer | 7 |
| **Total Java** | **158** |
| Liquibase XML | 5 |
| CSV test data | 11 |
| Config (pom.xml, application.yml) | 2 |

## Key Config Files

| File | Role |
|------|------|
| `pom.xml` | Maven build: Spring Boot 3.2.2 parent, JPA, Liquibase, H2, PostgreSQL, Lombok, jcalendar |
| `application.yml` | H2 in-memory DB (PostgreSQL mode), Liquibase enabled, Hibernate validate mode |
| `docker-compose.yml` | PostgreSQL 16.1 container on port 5555 |
| `liquibase-changelog-master.xml` | Orchestrates schema → functions → views → test data |
