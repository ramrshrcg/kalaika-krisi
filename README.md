# Kalika Krishi — Farm Website

A farm-to-table website for **Kalika Krishi Tatha Pashupanchi Farm**: a public
storefront where customers browse organic produce and place orders over
WhatsApp / phone, plus a small staff area for managing products, orders and
customer messages.

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4 (this folder)
- **Backend:** Node + Express + SQLite — see [`server/`](./server)

---

## Quick start (local development)

You need **Node.js 22 or newer** (the backend uses the built-in `node:sqlite`).

### 1. Backend API

```bash
cd server
npm install
cp .env.example .env     # then edit .env (see below)
npm run dev              # starts the API on http://localhost:4000
```

### 2. Frontend

In a second terminal, from this folder:

```bash
npm install
cp .env.example .env     # then edit .env (see below)
npm run dev              # starts the site on http://localhost:5173
```

Open http://localhost:5173.

---

## Configuration

### Frontend `.env`

| Variable         | Purpose                                             |
| ---------------- | --------------------------------------------------- |
| `VITE_API_URL`   | Base URL of the backend API                         |
| `VITE_WHATSAPP`  | WhatsApp number, digits only (e.g. `9779800000000`) |
| `VITE_PHONE`     | Phone number shown to customers                     |
| `VITE_EMAIL`     | Public contact email                                |
| `VITE_ADDRESS`   | Address line shown in the footer / contact page     |

> **Set `VITE_WHATSAPP` to the farm's real WhatsApp number** — this is where
> every "Order on WhatsApp" message is sent.

### Backend `server/.env`

| Variable                         | Purpose                                        |
| -------------------------------- | ---------------------------------------------- |
| `PORT`                           | API port (default `4000`)                      |
| `CORS_ORIGIN`                    | Comma-separated allowed site origins           |
| `DB_PATH`                        | SQLite file location                           |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | First admin account (created on first run)     |
| `SELLER_EMAIL`/`SELLER_PASSWORD` | First farmer/seller account                    |

> There is **no default password** — staff accounts are created only from the
> email/password you set in `.env`. Choose a strong password, keep your real
> `.env` out of git (it's git-ignored), and you can change it later from
> **Settings → Security**. If you start the server with no `ADMIN_PASSWORD`,
> no staff account is created and the server logs a reminder.

---

## Features

- **Marketplace storefront** — 29+ products across Vegetables, Leafy Greens,
  Fruits, Grain, Pantry and Livestock, with search, category filters, product
  pages, related items and live stock status ("in stock" / "only N left" /
  "out of stock").
- **WhatsApp / phone ordering** — no online payment; orders are recorded and
  opened in WhatsApp pre-filled.
- **Order tracking** (`/track`) — customers check status with their reference
  and phone number.
- **Contact form** (`/contact`) and **FAQ** (`/faq`); floating WhatsApp chat
  button on every customer page.
- **Staff area** — dashboard, orders (with CSV export), product/stock
  management, and a messages inbox.

## How it works

### Customers (no account needed)
Browse the shop, add items to the cart (saved in the browser), then **Place
Order**. They fill in name / phone / address and the order opens in WhatsApp
pre-filled. The same order is also recorded in the backend so staff have a copy.
A contact form on **/contact** sends enquiries to the backend too, and customers
can follow their order on the **/track** page.

### Staff (log in at `/login`)
- **Dashboard** (admin) — revenue, order counts, products by category, recent orders
- **Orders** — every order request, with status (new → confirmed → delivered / cancelled)
- **Products** — add / edit / delete products and stock (powers the public shop)
- **Messages** — contact-form enquiries
- **Settings** — change your password

Roles: `admin` sees everything; `seller` sees Orders, Products, Messages, Settings.

---

## Scripts

Frontend:

```bash
npm run dev       # dev server
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build
```

Backend (`server/`):

```bash
npm run dev       # dev server with auto-reload
npm start         # production
npm run seed      # (re)seed products + staff accounts (safe to re-run)
```

---

## Deployment notes

- **Frontend** is a static build (`npm run build` → `dist/`). Host it on any
  static host (Vercel, Netlify, etc.). Set `VITE_API_URL` to your live API URL
  and the `VITE_WHATSAPP` / contact vars at build time.
- **Backend** is a Node service. Host it where Node 22+ runs (Render, Railway,
  a VPS, …). Set `CORS_ORIGIN` to your real site, e.g.
  `https://www.kalikakrishi.com.np`. The SQLite file in `server/data/` holds all
  data — back it up / use a persistent disk.
```
