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
    .prepare("SELECT id, name, email, role FROM users WHERE id = ?")
    .get(session.userId);
  return user || null;
}

// Express middleware: requires a valid staff session.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  const user = userForToken(token);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized. Please log in again." });
  }
  req.user = user;
  req.token = token;
  next();
}

// Express middleware: requires the admin role (use after requireAuth).
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }
  next();
}
