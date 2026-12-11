import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./db.js";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function verifyPassword(plain, hash) {
  return bcrypt.compareSync(plain, hash);
}

export function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.prepare("INSERT INTO sessions (token, userId, expiresAt) VALUES (?, ?, ?)").run(
    token,
    userId,
    expiresAt
  );
  return { token, expiresAt };
}

export function destroySession(token) {
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

function userForToken(token) {
  if (!token) return null;
  const session = db.prepare("SELECT * FROM sessions WHERE token = ?").get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    destroySession(token);
    return null;
  }
  const user = db
    .prepare("SELECT id, name, email, role, phone, address FROM users WHERE id = ?")
    .get(session.userId);
  return user || null;
}

function tokenFromReq(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

// Express middleware: requires a valid session (any role).
export function requireAuth(req, res, next) {
  const token = tokenFromReq(req);
  const user = userForToken(token);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized. Please log in again." });
  }
  req.user = user;
  req.token = token;
  next();
}

// Express middleware: attaches req.user if a valid token is present, but never
// blocks the request. Use for endpoints that work for guests and logged-in users.
export function optionalAuth(req, res, next) {
  const token = tokenFromReq(req);
  const user = userForToken(token);
  if (user) {
    req.user = user;
    req.token = token;
  }
  next();
}

// Express middleware: requires the admin role (use after requireAuth).
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }
  next();
}
