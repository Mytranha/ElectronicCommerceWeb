# API contract (v1 draft)

Base URL in development: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Health check |
| GET | `/products` | Public | List active products; add pagination/filtering |
| GET | `/products/:id` | Public | Product details |
| POST | `/auth/register` | Public | Register account (not implemented yet) |
| POST | `/auth/login` | Public | Login (not implemented yet) |
| GET | `/cart` | Customer | Get own cart (not implemented yet) |
| POST | `/orders` | Customer | Create order (not implemented yet) |
| GET | `/orders/my-orders` | Customer | List own orders (not implemented yet) |
| POST | `/admin/products` | Admin | Create product (not implemented yet) |

## Response convention
Success: `{ "data": ... }`  
Error: `{ "error": { "message": "Human-readable message" } }`

Document request/response schemas, status codes, pagination, and authorization when implementing each endpoint. Do not expose password hashes or internal secrets.
