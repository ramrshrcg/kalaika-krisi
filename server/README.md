# Kalika Krishi — Backend API

Node + Express + SQLite API for the Kalika Krishi website. Requires **Node 22+**
(uses the built-in `node:sqlite`, so there are no native build steps).

```bash
npm install
cp .env.example .env    # edit values, especially passwords + WhatsApp number
npm run dev             # http://localhost:4000
```

The database (SQLite) is created and seeded automatically on first run at the
path in `DB_PATH` (default `./data/kalika.db`): 6 starter products plus the admin
and seller accounts from `.env`.

## Endpoints

Public:

- `GET  /api/health`
- `GET  /api/config` — farm WhatsApp / phone
- `GET  /api/products` — active products
- `GET  /api/products/:id`
- `POST /api/orders` — place an order request
- `POST /api/inquiries` — contact-form message

Staff (send `Authorization: Bearer <token>` from `POST /api/auth/login`):

- `GET/POST/PUT/DELETE /api/products` (and `?all=1` to include hidden)
- `GET /api/orders`, `GET /api/orders/stats`, `PATCH /api/orders/:id`
- `GET /api/inquiries`, `PATCH /api/inquiries/:id`
- `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/change-password`

Sessions are random bearer tokens stored in the `sessions` table (7-day expiry);
passwords are bcrypt-hashed.
