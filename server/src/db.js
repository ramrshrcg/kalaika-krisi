import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";
import { SEED_PRODUCTS } from "./seed-products.js";

// Postgres in production (set DATABASE_URL), SQLite locally (zero setup).
// Both expose the same async interface: db.get / db.all / db.run / db.exec.
// SQL uses `?` positional or `@name` named placeholders and double-quoted
// camelCase identifiers — valid in both SQLite and Postgres.
const USE_PG = !!process.env.DATABASE_URL;
export const dbKind = USE_PG ? "postgres" : "sqlite";

let impl = null;

function isNamed(params) {
  return (
    params.length === 1 &&
    params[0] &&
    typeof params[0] === "object" &&
    !Array.isArray(params[0])
  );
}

async function makePg() {
  const pg = (await import("pg")).default;
  // Return BIGINT (int8) as a JS number — our values (ms epochs, counts) are
  // well within Number.MAX_SAFE_INTEGER.
  pg.types.setTypeParser(20, (v) => (v == null ? v : parseInt(v, 10)));

  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL)
      ? false
      : { rejectUnauthorized: false },
  });

  const compile = (sql, params) => {
    if (isNamed(params)) {
      const obj = params[0];
      const values = [];
      const text = sql.replace(/@(\w+)/g, (_, key) => {
        values.push(obj[key] === undefined ? null : obj[key]);
        return `$${values.length}`;
      });
      return { text, values };
    }
    let i = 0;
    const text = sql.replace(/\?/g, () => `$${++i}`);
    return { text, values: params };
  };

  return {
    async all(sql, ...params) {
      const { text, values } = compile(sql, params);
      return (await pool.query(text, values)).rows;
    },
    async get(sql, ...params) {
      const { text, values } = compile(sql, params);
      return (await pool.query(text, values)).rows[0];
    },
    async run(sql, ...params) {
      const { text, values } = compile(sql, params);
      const r = await pool.query(text, values);
      return { changes: r.rowCount, rows: r.rows };
    },
    async exec(sql) {
      await pool.query(sql);
    },
  };
}

async function makeSqlite() {
  const { DatabaseSync } = await import("node:sqlite");
  const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const dbPath = process.env.DB_PATH
    ? path.resolve(serverRoot, process.env.DB_PATH)
    : path.resolve(serverRoot, "data", "kalika.db");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sdb = new DatabaseSync(dbPath);
  sdb.exec("PRAGMA journal_mode = WAL;");

  return {
    async all(sql, ...params) {
      return sdb.prepare(sql).all(...params);
    },
    async get(sql, ...params) {
      return sdb.prepare(sql).get(...params);
    },
    async run(sql, ...params) {
      const r = sdb.prepare(sql).run(...params);
      return { changes: Number(r.changes), rows: [] };
    },
    async exec(sql) {
      sdb.exec(sql);
    },
  };
}

export const db = {
  all: (sql, ...p) => impl.all(sql, ...p),
  get: (sql, ...p) => impl.get(sql, ...p),
  run: (sql, ...p) => impl.run(sql, ...p),
  exec: (sql) => impl.exec(sql),
};

// -- Schema ------------------------------------------------------------------

const PG_SCHEMA = `
  CREATE TABLE IF NOT EXISTS products (
    id              SERIAL PRIMARY KEY,
    name            TEXT NOT NULL,
    price           INTEGER NOT NULL,
    unit            TEXT NOT NULL DEFAULT '',
    image           TEXT NOT NULL DEFAULT '',
    category        TEXT NOT NULL DEFAULT 'Produce',
    tag             TEXT NOT NULL DEFAULT '',
    "isCatchWeight" INTEGER NOT NULL DEFAULT 0,
    "estimatedWeight" DOUBLE PRECISION,
    uin             TEXT,
    description     TEXT NOT NULL DEFAULT '',
    stock           INTEGER NOT NULL DEFAULT 0,
    active          INTEGER NOT NULL DEFAULT 1,
    "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS orders (
    id             SERIAL PRIMARY KEY,
    reference      TEXT NOT NULL UNIQUE,
    "customerName" TEXT NOT NULL,
    phone          TEXT NOT NULL,
    address        TEXT NOT NULL DEFAULT '',
    note           TEXT NOT NULL DEFAULT '',
    items          TEXT NOT NULL DEFAULT '[]',
    total          INTEGER NOT NULL DEFAULT 0,
    channel        TEXT NOT NULL DEFAULT 'web',
    status         TEXT NOT NULL DEFAULT 'new',
    "userId"       INTEGER,
    "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS inquiries (
    id          SERIAL PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL DEFAULT '',
    phone       TEXT NOT NULL DEFAULT '',
    subject     TEXT NOT NULL DEFAULT '',
    message     TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'new',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS users (
    id             SERIAL PRIMARY KEY,
    name           TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    role           TEXT NOT NULL DEFAULT 'seller',
    phone          TEXT NOT NULL DEFAULT '',
    address        TEXT NOT NULL DEFAULT '',
    "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token       TEXT PRIMARY KEY,
    "userId"    INTEGER NOT NULL,
    "expiresAt" BIGINT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`;

const SQLITE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS products (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT NOT NULL,
    price          INTEGER NOT NULL,
    unit           TEXT NOT NULL DEFAULT '',
    image          TEXT NOT NULL DEFAULT '',
    category       TEXT NOT NULL DEFAULT 'Produce',
    tag            TEXT NOT NULL DEFAULT '',
    "isCatchWeight"  INTEGER NOT NULL DEFAULT 0,
    "estimatedWeight" REAL,
    uin            TEXT,
    description    TEXT NOT NULL DEFAULT '',
    stock          INTEGER NOT NULL DEFAULT 0,
    active         INTEGER NOT NULL DEFAULT 1,
    "createdAt"    TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS orders (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    reference      TEXT NOT NULL UNIQUE,
    "customerName" TEXT NOT NULL,
    phone          TEXT NOT NULL,
    address        TEXT NOT NULL DEFAULT '',
    note           TEXT NOT NULL DEFAULT '',
    items          TEXT NOT NULL DEFAULT '[]',
    total          INTEGER NOT NULL DEFAULT 0,
    channel        TEXT NOT NULL DEFAULT 'web',
    status         TEXT NOT NULL DEFAULT 'new',
    "userId"       INTEGER,
    "createdAt"    TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS inquiries (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL DEFAULT '',
    phone       TEXT NOT NULL DEFAULT '',
    subject     TEXT NOT NULL DEFAULT '',
    message     TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'new',
    "createdAt" TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS users (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    role           TEXT NOT NULL DEFAULT 'seller',
    phone          TEXT NOT NULL DEFAULT '',
    address        TEXT NOT NULL DEFAULT '',
    "createdAt"    TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token       TEXT PRIMARY KEY,
    "userId"    INTEGER NOT NULL,
    "expiresAt" INTEGER NOT NULL,
    "createdAt" TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

// Older SQLite databases created before customer accounts need these columns.
async function sqliteMigrations() {
  const ensure = async (table, column, ddl) => {
    const cols = await impl.all(`PRAGMA table_info(${table})`);
    if (!cols.some((c) => c.name === column)) {
      await impl.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
    }
  };
  await ensure("users", "phone", "phone TEXT NOT NULL DEFAULT ''");
  await ensure("users", "address", "address TEXT NOT NULL DEFAULT ''");
  await ensure("orders", "userId", '"userId" INTEGER');
}

export async function initDatabase() {
  impl = USE_PG ? await makePg() : await makeSqlite();
  await impl.exec(USE_PG ? PG_SCHEMA : SQLITE_SCHEMA);
  if (!USE_PG) await sqliteMigrations();
  console.log(`[db] ready (${dbKind})`);
}

// -- First-run seeding -------------------------------------------------------

async function seedProducts() {
  const { count } = await db.get("SELECT COUNT(*) AS count FROM products");
  if (Number(count) > 0) return;
  const sql = `
    INSERT INTO products
      (name, price, unit, image, category, tag, "isCatchWeight", "estimatedWeight", uin, description, stock)
    VALUES
      (@name, @price, @unit, @image, @category, @tag, @isCatchWeight, @estimatedWeight, @uin, @description, @stock)
  `;
  for (const p of SEED_PRODUCTS) await db.run(sql, p);
  console.log(`[db] Seeded ${SEED_PRODUCTS.length} products.`);
}

async function seedUser(name, email, password, role) {
  if (!email || !password) return;
  const existing = await db.get("SELECT id FROM users WHERE email = ?", email);
  if (existing) return;
  const passwordHash = bcrypt.hashSync(password, 10);
  await db.run(
    'INSERT INTO users (name, email, "passwordHash", role) VALUES (?, ?, ?, ?)',
    name,
    email.toLowerCase(),
    passwordHash,
    role
  );
  console.log(`[db] Created ${role} account: ${email}`);
}

export async function seedDatabase() {
  await seedProducts();

  // Staff accounts are created ONLY from environment variables — there is no
  // hard-coded default password, so nothing sensitive ships in the repo.
  if (process.env.ADMIN_PASSWORD) {
    await seedUser(
      process.env.ADMIN_NAME || "Farm Admin",
      process.env.ADMIN_EMAIL || "admin@example.com",
      process.env.ADMIN_PASSWORD,
      "admin"
    );
  }
  if (process.env.SELLER_PASSWORD) {
    await seedUser(
      process.env.SELLER_NAME || "Farm Seller",
      process.env.SELLER_EMAIL || "seller@example.com",
      process.env.SELLER_PASSWORD,
      "seller"
    );
  }

  const { c } = await db.get("SELECT COUNT(*) AS c FROM users");
  if (Number(c) === 0) {
    console.warn(
      "[db] No staff accounts exist. Set ADMIN_EMAIL + ADMIN_PASSWORD in your .env, then run `npm run seed`."
    );
  }
}
