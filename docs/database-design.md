# Database design (initial proposal)

Initial entities: User, Category, Product, Cart, CartItem, Order, OrderItem, Payment.

Relationships:
- Category 1:N Product
- User 1:1 Cart (optional until cart is created)
- Cart 1:N CartItem
- Product 1:N CartItem
- User 1:N Order
- Order 1:N OrderItem
- Product 1:N OrderItem
- Order 1:N Payment (supports multiple payment attempts)

Important: `OrderItem.unitPrice` snapshots the product price at order time. Use database transactions for checkout and inventory updates. Review the schema as a team before the first migration.
