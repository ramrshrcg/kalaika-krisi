import { Router } from "express";
import { db } from "../db.js";
import { requireAuth, optionalAuth } from "../auth.js";

const router = Router();

const VALID_STATUS = ["new", "confirmed", "delivered", "cancelled"];

function serialize(row) {
  let items = [];
  try {
    items = JSON.parse(row.items);
  } catch {
    items = [];
  }
  return { ...row, items };
}

function makeReference() {
  // ORD-XXXXX based on time + random, human friendly.
  const n = Math.floor(10000 + Math.random() * 89999);
  return `ORD-${n}`;
}

// POST /api/orders   (public; links to the account when logged in)
router.post("/", optionalAuth, (req, res) => {
  const customerName = String(req.body.customerName || "").trim();
  const phone = String(req.body.phone || "").trim();
  const address = String(req.body.address || "").trim();
  const note = String(req.body.note || "").trim();
  const channel = ["whatsapp", "phone", "web"].includes(req.body.channel)
    ? req.body.channel
    : "web";
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  const total = Math.max(0, Math.round(Number(req.body.total) || 0));

  if (!customerName || !phone) {
    return res
      .status(400)
      .json({ error: "Your name and phone number are required." });
  }
  if (items.length === 0) {
    return res.status(400).json({ error: "Your order is empty." });
  }

  // Keep a compact, safe snapshot of each line item.
  const safeItems = items.map((it) => ({
    name: String(it.name || "").slice(0, 200),
    quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
    price: Math.max(0, Math.round(Number(it.price) || 0)),
    unit: String(it.unit || "").slice(0, 60),
  }));

  let reference = makeReference();
  // Guard against the rare reference collision.
  for (let i = 0; i < 5; i++) {
    const exists = db.prepare("SELECT 1 FROM orders WHERE reference = ?").get(reference);
    if (!exists) break;
    reference = makeReference();
  }

  const userId = req.user ? req.user.id : null;
  const info = db
    .prepare(
      `INSERT INTO orders (reference, customerName, phone, address, note, items, total, channel, userId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      reference,
      customerName,
      phone,
      address,
      note,
      JSON.stringify(safeItems),
      total,
      channel,
      userId
    );

  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json(serialize(row));
});

// GET /api/orders   (staff)
router.get("/", requireAuth, (req, res) => {
  const status = req.query.status;
  let rows;
  if (status && VALID_STATUS.includes(status)) {
    rows = db.prepare("SELECT * FROM orders WHERE status = ? ORDER BY id DESC").all(status);
  } else {
    rows = db.prepare("SELECT * FROM orders ORDER BY id DESC").all();
  }
  res.json(rows.map(serialize));
});

// GET /api/orders/stats   (staff) -> dashboard numbers
router.get("/stats", requireAuth, (req, res) => {
  const total = db.prepare("SELECT COUNT(*) AS c FROM orders").get().c;
  const newCount = db.prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'new'").get().c;
  const delivered = db.prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'delivered'").get().c;
  const revenue =
    db.prepare("SELECT COALESCE(SUM(total), 0) AS s FROM orders WHERE status != 'cancelled'").get().s;
  const products = db.prepare("SELECT COUNT(*) AS c FROM products WHERE active = 1").get().c;
  const inquiries = db.prepare("SELECT COUNT(*) AS c FROM inquiries WHERE status = 'new'").get().c;

  const byCategory = db
    .prepare(
      `SELECT category AS name, COUNT(*) AS value FROM products WHERE active = 1 GROUP BY category`
    )
    .all();

  res.json({ total, newCount, delivered, revenue, products, inquiries, byCategory });
});

// GET /api/orders/mine   (any logged-in user) -> that account's own orders
router.get("/mine", requireAuth, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM orders WHERE userId = ? ORDER BY id DESC")
    .all(req.user.id);
  res.json(rows.map(serialize));
});

// GET /api/orders/track?reference=&phone=   (public)
// Returns a limited, public view of one order when both the reference and the
// phone number match. Requiring both prevents guessing other people's orders.
router.get("/track", (req, res) => {
  const reference = String(req.query.reference || "").trim().toUpperCase();
  const phoneDigits = String(req.query.phone || "").replace(/\D/g, "");
  if (!reference || !phoneDigits) {
    return res.status(400).json({ error: "Order reference and phone number are required." });
  }
  const row = db
    .prepare("SELECT * FROM orders WHERE UPPER(reference) = ?")
    .get(reference);
  if (!row || row.phone.replace(/\D/g, "") !== phoneDigits) {
    return res.status(404).json({ error: "No matching order found. Check the reference and phone number." });
  }
  const order = serialize(row);
  res.json({
    reference: order.reference,
    status: order.status,
    total: order.total,
    createdAt: order.createdAt,
    customerName: order.customerName,
    items: order.items,
  });
});

// PATCH /api/orders/:id   (staff) { status }
router.patch("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const status = req.body.status;
  if (!VALID_STATUS.includes(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }
  const info = db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  if (info.changes === 0) return res.status(404).json({ error: "Order not found." });
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  res.json(serialize(row));
});

export default router;
