import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import {
  verifyPassword,
  createSession,
  destroySession,
  requireAuth,
} from "../auth.js";

const router = Router();

// POST /api/auth/login  { email, password }
router.post("/login", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const { token, expiresAt } = createSession(user.id);
  res.json({
    token,
    expiresAt,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

// POST /api/auth/logout
router.post("/logout", requireAuth, (req, res) => {
  destroySession(req.token);
  res.json({ ok: true });
});

// GET /api/auth/me  -> current staff user
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// POST /api/auth/change-password  { currentPassword, newPassword }
router.post("/change-password", requireAuth, (req, res) => {
  const currentPassword = String(req.body.currentPassword || "");
  const newPassword = String(req.body.newPassword || "");
  if (newPassword.length < 8) {
    return res
      .status(400)
      .json({ error: "New password must be at least 8 characters." });
  }
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  if (!verifyPassword(currentPassword, user.passwordHash)) {
    return res.status(400).json({ error: "Current password is incorrect." });
  }
  const passwordHash = bcrypt.hashSync(newPassword, 10);
  db.prepare("UPDATE users SET passwordHash = ? WHERE id = ?").run(
    passwordHash,
    user.id
  );
  res.json({ ok: true });
});

export default router;
