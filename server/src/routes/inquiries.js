import { Router } from "express";
import { db } from "../db.js";
import { requireAuth } from "../auth.js";

const router = Router();

// POST /api/inquiries   (public) -> contact form submission
router.post("/", (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim();
  const phone = String(req.body.phone || "").trim();
  const subject = String(req.body.subject || "").trim().slice(0, 200);
  const message = String(req.body.message || "").trim();

  if (!name || !message) {
    return res.status(400).json({ error: "Name and message are required." });
  }
  if (!email && !phone) {
    return res
      .status(400)
      .json({ error: "Please leave an email or phone number so we can reply." });
  }

  const info = db
    .prepare(
      `INSERT INTO inquiries (name, email, phone, subject, message)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(name, email, phone, subject, message.slice(0, 4000));

  const row = db.prepare("SELECT * FROM inquiries WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json(row);
});

// GET /api/inquiries   (staff)
router.get("/", requireAuth, (req, res) => {
  const rows = db.prepare("SELECT * FROM inquiries ORDER BY id DESC").all();
  res.json(rows);
});

// PATCH /api/inquiries/:id   (staff) { status }
router.patch("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const status = ["new", "read"].includes(req.body.status) ? req.body.status : "read";
  const info = db.prepare("UPDATE inquiries SET status = ? WHERE id = ?").run(status, id);
  if (info.changes === 0) return res.status(404).json({ error: "Inquiry not found." });
  const row = db.prepare("SELECT * FROM inquiries WHERE id = ?").get(id);
  res.json(row);
});

export default router;
