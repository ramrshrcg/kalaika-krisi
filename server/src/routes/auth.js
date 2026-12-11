import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import { verifyPassword, createSession, destroySession, requireAuth } from "../auth.js";
import { ah } from "../http.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone || "",
    address: u.address || "",
  };
}

// POST /api/auth/register  { name, email, password, phone?, address? }
// Creates a customer account (never staff) and signs them in.
router.post(
  "/register",
  ah(async (req, res) => {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const phone = String(req.body.phone || "").trim();
    const address = String(req.body.address || "").trim();

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required." });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters." });
    }

    const existing = await db.get("SELECT id FROM users WHERE email = ?", email);
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const user = await db.get(
      `INSERT INTO users (name, email, "passwordHash", role, phone, address)
       VALUES (?, ?, ?, 'customer', ?, ?) RETURNING *`,
      name,
      email,
      passwordHash,
      phone,
      address
    );

    const { token, expiresAt } = await createSession(user.id);
    res.status(201).json({ token, expiresAt, user: publicUser(user) });
  })
);

// POST /api/auth/login  { email, password }
router.post(
  "/login",
  ah(async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await db.get("SELECT * FROM users WHERE email = ?", email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const { token, expiresAt } = await createSession(user.id);
    res.json({ token, expiresAt, user: publicUser(user) });
  })
);

// PUT /api/auth/profile  { name?, phone?, address? }  (any logged-in user)
router.put(
  "/profile",
  requireAuth,
  ah(async (req, res) => {
    const name = req.body.name !== undefined ? String(req.body.name).trim() : req.user.name;
    const phone = req.body.phone !== undefined ? String(req.body.phone).trim() : req.user.phone;
    const address =
      req.body.address !== undefined ? String(req.body.address).trim() : req.user.address;
    if (!name) {
      return res.status(400).json({ error: "Name cannot be empty." });
    }
    const user = await db.get(
      "UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ? RETURNING *",
      name,
      phone,
      address,
      req.user.id
    );
    res.json({ user: publicUser(user) });
  })
);

// POST /api/auth/logout
router.post(
  "/logout",
  requireAuth,
  ah(async (req, res) => {
    await destroySession(req.token);
    res.json({ ok: true });
  })
);

// GET /api/auth/me  -> current user
router.get(
  "/me",
  requireAuth,
  ah(async (req, res) => {
    res.json({ user: req.user });
  })
);

// POST /api/auth/change-password  { currentPassword, newPassword }
router.post(
  "/change-password",
  requireAuth,
  ah(async (req, res) => {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    if (newPassword.length < 8) {
      return res.status(400).json({ error: "New password must be at least 8 characters." });
    }
    const user = await db.get("SELECT * FROM users WHERE id = ?", req.user.id);
    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return res.status(400).json({ error: "Current password is incorrect." });
    }
    const passwordHash = bcrypt.hashSync(newPassword, 10);
    await db.run('UPDATE users SET "passwordHash" = ? WHERE id = ?', passwordHash, user.id);
    res.json({ ok: true });
  })
);

export default router;
