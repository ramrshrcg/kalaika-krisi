# Kalika Krishi — Backend API

Node + Express API for the Kalika Krishi website. Uses **Postgres** when
`DATABASE_URL` is set (production), and falls back to the built-in `node:sqlite`
locally (no setup, no native build steps). Requires **Node 22+**.

```bash
npm install
cp .env.example .env    # edit values, especially passwords + WhatsApp number
npm run dev             # http://localhost:4000  (SQLite, unless DATABASE_URL is set)
```

The schema is created and seeded automatically on first run — 29 products plus
the admin/seller accounts from `.env`. Locally the SQLite file lives at `DB_PATH`
(default `./data/kalika.db`); in production the data lives in Postgres. See
[`../DEPLOY.md`](../DEPLOY.md) for hosting on Render.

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
