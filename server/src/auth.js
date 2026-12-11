import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./db.js";
import { ah } from "./http.js";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function verifyPassword(plain, hash) {
  return bcrypt.compareSync(plain, hash);
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  await db.run(
    'INSERT INTO sessions (token, "userId", "expiresAt") VALUES (?, ?, ?)',
    token,
    userId,
    expiresAt
  );
  return { token, expiresAt };
}

export async function destroySession(token) {
  await db.run("DELETE FROM sessions WHERE token = ?", token);
}

function tokenFromReq(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

async function userForToken(token) {
  if (!token) return null;
  const session = await db.get("SELECT * FROM sessions WHERE token = ?", token);
  if (!session) return null;
  if (Number(session.expiresAt) < Date.now()) {
    await destroySession(token);
    return null;
  }
  const user = await db.get(
    "SELECT id, name, email, role, phone, address FROM users WHERE id = ?",
    session.userId
  );
  return user || null;
}

// Express middleware: requires a valid session (any role).
export const requireAuth = ah(async (req, res, next) => {
  const token = tokenFromReq(req);
  const user = await userForToken(token);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized. Please log in again." });
  }
  req.user = user;
  req.token = token;
  next();
});

// Express middleware: attaches req.user if a valid token is present, but never
// blocks the request. Use for endpoints that work for guests and logged-in users.
export const optionalAuth = ah(async (req, res, next) => {
  const token = tokenFromReq(req);
  const user = await userForToken(token);
  if (user) {
    req.user = user;
    req.token = token;
  }
  next();
});

// Express middleware: requires the admin role (use after requireAuth).
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }
  next();
}
