# Ayurvedh Store — 3-Tier, 3-Microservice Starter

A small Ayurvedic products storefront built with:
- **Presentation tier:** React + Vite
- **Application tier:** Express API Gateway + 3 independent microservices
- **Data tier:** MongoDB (separate collections/databases per service)

## Services
1. `user-service` — registration, login, profile (`/api/users`)
2. `product-service` — product catalogue and product details (`/api/products`)
3. `order-service` — create and view orders (`/api/orders`)

The API Gateway is the single frontend entry point and proxies requests to the three services. It is infrastructure/routing, not a fourth business microservice.

## Run locally with Docker
1. Install Docker Desktop.
2. Copy `.env.example` to `.env` in the project root.
3. Run:
   ```bash
   docker compose up --build
   ```
4. Open http://localhost:5173

Gateway: http://localhost:8080/health

## Run without Docker
Requirements: Node.js 20+, MongoDB running locally.

For each backend folder (`backend/user-service`, `backend/product-service`, `backend/order-service`, `backend/api-gateway`):
```bash
npm install
npm run dev
```
Copy each service's `.env.example` to `.env` and adjust MongoDB URLs/ports.
For frontend:
```bash
cd frontend
npm install
npm run dev
```
Set `VITE_API_URL=http://localhost:8080` in `frontend/.env`.

## Demo accounts and seed products
No demo password is pre-created. Register through the website.
The product service seeds sample products automatically when its catalogue is empty.

## API overview
- `POST /api/users/register` — `{ "name", "email", "password" }`
- `POST /api/users/login` — `{ "email", "password" }`
- `GET /api/users/me` — requires `Authorization: Bearer <token>`
- `GET /api/products` — public catalogue
- `GET /api/products/:id` — product detail
- `POST /api/orders` — requires token; `{ "items": [{ "productId", "quantity" }] }`
- `GET /api/orders/my` — requires token

## Important
This is a learning/demo starter, not a production-ready medical or commerce system. Product descriptions are illustrative and make no treatment claims. Before production, add payment-provider integration, inventory reservation, shipping/tax rules, email/SMS, rate limiting, centralized logs, tests, backups, HTTPS, secret management, and security review. Do not treat Ayurvedic products as substitutes for medical care.
