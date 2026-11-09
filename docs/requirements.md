# Requirements

## Customer
- Browse, search, filter, and view products.
- Register and sign in.
- Manage a cart and place orders.
- View their own order history and profile.

## Admin
- Create/update/archive products and categories.
- Review orders and update order status.
- Manage user accounts and roles.

## Non-functional requirements
- Validate all input on the server.
- Enforce authorization on every protected API endpoint.
- Calculate prices and totals on the server, never trust client totals.
- Store password hashes, not plaintext passwords.
- Keep secrets in environment variables.
- Add tests for business-critical flows.
