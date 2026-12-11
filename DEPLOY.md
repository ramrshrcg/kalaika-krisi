# Deploying Kalika Krishi (Render + Cloudflare)

The live site is a **Render static site** (the frontend) behind **Cloudflare**.
Pushing to GitHub only updates the code — the site changes **only when Render
rebuilds and redeploys**. This guide sets up automatic deploys plus the backend
so customer accounts, orders and tracking work on the live domain.

There are two pieces:

| Piece | What it is | Where it runs |
| --- | --- | --- |
| **Frontend** (`/`) | Vite static build (`dist/`) | Render **Static Site** (free) |
| **Backend** (`/server`) | Node + Express API | Render **Web Service** (free) |
| **Database** | Postgres (persists data) | Render **Postgres** (free tier) |

> The API uses **Postgres** in production (via `DATABASE_URL`) and falls back to
> a local **SQLite** file when that variable is absent — so local development
> needs no database setup.

---

## Recommended: one-click Blueprint

The repo now contains **`render.yaml`**, which describes both services.

1. In Render: **New + → Blueprint**, pick the `kalaika-krisi` repo, confirm the
   branch is `main`. Render reads `render.yaml` and creates the **Postgres
   database, the API service and the static site** (and wires `DATABASE_URL`
   automatically).
2. When prompted, fill in the secret env vars (they are **not** in git):
   - **API service** (`kalika-krishi-api`):
     - `ADMIN_EMAIL` — your admin login email
     - `ADMIN_PASSWORD` — a **strong** password (there is no default)
     - `SELLER_EMAIL`, `SELLER_PASSWORD` — the seller account (optional)
     - `FARM_WHATSAPP` — e.g. `9779800000000` (country code, no `+`)
     - `FARM_PHONE` — e.g. `+9779800000000`
   - **Web service** (`kalika-krishi-web`):
     - `VITE_WHATSAPP`, `VITE_PHONE`, `VITE_EMAIL`, `VITE_ADDRESS` — same farm
       details shown on the site. (`VITE_API_URL` is wired automatically.)
3. Deploy. Both build and go live; **every future push to `main` auto-deploys.**

> **Already have a static site on Render?** A Blueprint creates *new* services,
> so either (a) delete the old static site and let the Blueprint own both, or
> (b) skip the Blueprint and configure manually (below). Don't run both copies
> of the frontend.

---

## Manual setup (keep your existing static site)

**Frontend (existing static site):**
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Auto-Deploy:** On
- **Rewrite rule:** source `/*` → destination `/index.html` (action: Rewrite) —
  needed so client-side routes like `/market` don't 404.
- **Environment:** add `VITE_API_URL = https://<your-api>.onrender.com` plus
  `VITE_WHATSAPP`, `VITE_PHONE`, `VITE_EMAIL`, `VITE_ADDRESS`.

> ⚠️ `dist/` is no longer committed to git (build output shouldn't be). So the
> static site **must build** (the Build Command above) rather than serve a
> committed folder. If your site was set to publish a committed `dist/`, switch
> it to the Build Command above or it will serve nothing.

**Database (new Postgres):**
- Render → **New + → Postgres** → free plan. Copy its **Internal Database URL**.

**Backend (new Web Service):**
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment:** `DATABASE_URL=<the Internal Database URL>`,
  `CORS_ORIGIN=https://www.kalikakrishi.com.np,https://kalikakrishi.com.np`,
  and the `ADMIN_*` / `SELLER_*` / `FARM_*` secrets listed above.

---

## Custom domain + Cloudflare

1. In the Render **static site** → **Settings → Custom Domains**, add
   `www.kalikakrishi.com.np` (and the apex if you use it).
2. In **Cloudflare DNS**, point the records at Render as Render instructs
   (usually a `CNAME` for `www` → your Render static URL), proxied (orange
   cloud) is fine.
3. After a deploy, if you still see the old site, **purge the Cloudflare cache**
   (Caching → Configuration → Purge Everything). Vite assets are content-hashed,
   so this is rarely needed, but it's the first thing to try.

The API does **not** need a custom domain — the frontend talks to it directly
at its `onrender.com` URL via `VITE_API_URL`.

---

## First boot / seeding

On first start the API seeds the 29 products and creates the admin/seller
accounts from the env vars. If you set `ADMIN_PASSWORD` **after** the first
boot, open the service **Shell** and run `npm run seed`, or just redeploy.

Log in at `https://www.kalikakrishi.com.np/login`.

---

## Database notes

- Data lives in **Render Postgres**, so it persists across deploys and restarts.
- Render's **free Postgres** has usage/time limits (check Render's current
  terms) — upgrading to a paid instance later is inexpensive and seamless.
- The **free web service** spins down after ~15 minutes of inactivity, so the
  first request after idle is slow (cold start). A paid instance avoids this.
- Locally you need nothing: without `DATABASE_URL` the API uses a SQLite file in
  `server/data/`. To test against Postgres locally, set `DATABASE_URL` to any
  Postgres connection string before `npm start`.
