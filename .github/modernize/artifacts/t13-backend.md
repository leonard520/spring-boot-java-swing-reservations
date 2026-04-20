# t13 — Client + Payment Backend: Controllers, DTOs, FK Mapping, Validation, Tests

## Summary
Implemented REST controllers, request/response DTOs, and unit tests for Client and Payment entities. Both have FK relationships: Client→Address, Payment→PaymentMethod. Controllers look up the FK entity during create and embed it in the response DTO. 16 new tests, all passing. Full suite: 59 tests, 0 failures.

## Deliverables
- [t13-backend-details.md](./t13-backend-details.md) — file listing with package structure and endpoint mapping
