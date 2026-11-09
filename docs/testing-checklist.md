# Testing checklist

## API
- [ ] Health endpoint returns 200.
- [ ] Invalid IDs and malformed bodies return 4xx responses.
- [ ] Unknown routes return 404.
- [ ] Errors do not leak stack traces or secrets in production.

## Auth (before release)
- [ ] Passwords are hashed.
- [ ] Protected endpoints reject unauthenticated requests.
- [ ] Admin endpoints reject customer accounts.
- [ ] Users cannot access another user's cart/orders.

## Products
- [ ] Price and stock values are validated server-side.
- [ ] Pagination/filtering behave as documented.
- [ ] Archived products cannot be purchased.

## Checkout (before release)
- [ ] Server recalculates order total.
- [ ] Stock is checked and updated transactionally.
- [ ] Order items retain price snapshots.
- [ ] Duplicate submissions are handled safely.
