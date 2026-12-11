import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";
import { SEED_PRODUCTS } from "./seed-products.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, "..");

const dbPath = process.env.DB_PATH
  ? path.resolve(serverRoot, process.env.DB_PATH)
  : path.resolve(serverRoot, "data", "kalika.db");

// Make sure the containing folder exists.
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS products (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT NOT NULL,
    price          INTEGER NOT NULL,
    unit           TEXT NOT NULL DEFAULT '',
    image          TEXT NOT NULL DEFAULT '',
    category       TEXT NOT NULL DEFAULT 'Produce',
    tag            TEXT NOT NULL DEFAULT '',
    isCatchWeight  INTEGER NOT NULL DEFAULT 0,
    estimatedWeight REAL,
    uin            TEXT,
    description    TEXT NOT NULL DEFAULT '',
    stock          INTEGER NOT NULL DEFAULT 0,
    active         INTEGER NOT NULL DEFAULT 1,
    createdAt      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    reference     TEXT NOT NULL UNIQUE,
    customerName  TEXT NOT NULL,
    phone         TEXT NOT NULL,
    address       TEXT NOT NULL DEFAULT '',
    note          TEXT NOT NULL DEFAULT '',
    items         TEXT NOT NULL DEFAULT '[]',
    total         INTEGER NOT NULL DEFAULT 0,
    channel       TEXT NOT NULL DEFAULT 'web',
    status        TEXT NOT NULL DEFAULT 'new',
    createdAt     TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL DEFAULT '',
    phone       TEXT NOT NULL DEFAULT '',
    subject     TEXT NOT NULL DEFAULT '',
    message     TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'new',
    createdAt   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    email        TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role         TEXT NOT NULL DEFAULT 'seller',
    createdAt    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token     TEXT PRIMARY KEY,
    userId    INTEGER NOT NULL,
    expiresAt INTEGER NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// -- Lightweight migrations --------------------------------------------------
// CREATE TABLE IF NOT EXISTS never alters an existing table, so add newer
// columns here. Table/column names are hard-coded literals (never user input).
function ensureColumn(table, column, ddl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  }
}
ensureColumn("users", "phone", "phone TEXT NOT NULL DEFAULT ''");
ensureColumn("users", "address", "address TEXT NOT NULL DEFAULT ''");
ensureColumn("orders", "userId", "userId INTEGER");

// -- First-run seeding -------------------------------------------------------

function seedProducts() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM products").get();
  if (count > 0) return;

  const insert = db.prepare(`
    INSERT INTO products
      (name, price, unit, image, category, tag, isCatchWeight, estimatedWeight, uin, description, stock)
    VALUES
      (@name, @price, @unit, @image, @category, @tag, @isCatchWeight, @estimatedWeight, @uin, @description, @stock)
  `);
  for (const p of SEED_PRODUCTS) insert.run(p);
  console.log(`[db] Seeded ${SEED_PRODUCTS.length} products.`);
}

function seedUser(name, email, password, role) {
  if (!email || !password) return;
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) return;
  const passwordHash = bcrypt.hashSync(password, 10);
  db.prepare(
    "INSERT INTO users (name, email, passwordHash, role) VALUES (?, ?, ?, ?)"
  ).run(name, email.toLowerCase(), passwordHash, role);
  console.log(`[db] Created ${role} account: ${email}`);
}

export function seedDatabase() {
  seedProducts();

  // Staff accounts are created ONLY from environment variables — there is no
  // hard-coded default password, so nothing sensitive ships in the repo.
  if (process.env.ADMIN_PASSWORD) {
    seedUser(
      process.env.ADMIN_NAME || "Farm Admin",
      process.env.ADMIN_EMAIL || "admin@example.com",
      process.env.ADMIN_PASSWORD,
      "admin"
    );
  }
  if (process.env.SELLER_PASSWORD) {
    seedUser(
      process.env.SELLER_NAME || "Farm Seller",
      process.env.SELLER_EMAIL || "seller@example.com",
      process.env.SELLER_PASSWORD,
      "seller"
    );
  }

  const staffCount = db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
  if (staffCount === 0) {
    console.warn(
      "[db] No staff accounts exist. Set ADMIN_EMAIL + ADMIN_PASSWORD in your .env, then run `npm run seed`."
    );
  }
}
