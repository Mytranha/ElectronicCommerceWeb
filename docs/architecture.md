# Architecture

`Browser (React)` -> `REST API (Express)` -> `Prisma ORM` -> `PostgreSQL`

Frontend must not connect directly to the database. Backend modules should keep responsibilities separated:
- `*.routes.js`: endpoint definitions
- `*.controller.js`: HTTP request/response handling
- `*.service.js`: business logic and database operations
- `*.validation.js`: request validation (to be added per endpoint)

Suggested API prefix: `/api/v1`.
