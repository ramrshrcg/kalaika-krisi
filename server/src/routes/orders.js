import { Router } from "express";
import { db } from "../db.js";
import { requireAuth, optionalAuth } from "../auth.js";
import { ah } from "../http.js";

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
router.post(
  "/",
  optionalAuth,
  ah(async (req, res) => {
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
      return res.status(400).json({ error: "Your name and phone number are required." });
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
      const exists = await db.get("SELECT 1 AS one FROM orders WHERE reference = ?", reference);
      if (!exists) break;
      reference = makeReference();
    }

    const userId = req.user ? req.user.id : null;
    const row = await db.get(
      `INSERT INTO orders (reference, "customerName", phone, address, note, items, total, channel, "userId")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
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

    res.status(201).json(serialize(row));
  })
);

// GET /api/orders   (staff)
router.get(
  "/",
  requireAuth,
  ah(async (req, res) => {
    const status = req.query.status;
    let rows;
    if (status && VALID_STATUS.includes(status)) {
      rows = await db.all("SELECT * FROM orders WHERE status = ? ORDER BY id DESC", status);
    } else {
      rows = await db.all("SELECT * FROM orders ORDER BY id DESC");
    }
    res.json(rows.map(serialize));
  })
);

// GET /api/orders/stats   (staff) -> dashboard numbers
router.get(
  "/stats",
  requireAuth,
  ah(async (req, res) => {
    const total = (await db.get("SELECT COUNT(*) AS c FROM orders")).c;
    const newCount = (await db.get("SELECT COUNT(*) AS c FROM orders WHERE status = 'new'")).c;
    const delivered = (await db.get("SELECT COUNT(*) AS c FROM orders WHERE status = 'delivered'")).c;
    const revenue = (
      await db.get("SELECT COALESCE(SUM(total), 0) AS s FROM orders WHERE status != 'cancelled'")
    ).s;
    const products = (await db.get("SELECT COUNT(*) AS c FROM products WHERE active = 1")).c;
    const inquiries = (await db.get("SELECT COUNT(*) AS c FROM inquiries WHERE status = 'new'")).c;

    const byCategory = await db.all(
      "SELECT category AS name, COUNT(*) AS value FROM products WHERE active = 1 GROUP BY category"
    );

    res.json({
      total: Number(total),
      newCount: Number(newCount),
      delivered: Number(delivered),
      revenue: Number(revenue),
      products: Number(products),
      inquiries: Number(inquiries),
      byCategory: byCategory.map((r) => ({ name: r.name, value: Number(r.value) })),
    });
  })
);

// GET /api/orders/mine   (any logged-in user) -> that account's own orders
router.get(
  "/mine",
  requireAuth,
  ah(async (req, res) => {
    const rows = await db.all(
      'SELECT * FROM orders WHERE "userId" = ? ORDER BY id DESC',
      req.user.id
    );
    res.json(rows.map(serialize));
  })
);

// GET /api/orders/track?reference=&phone=   (public)
// Returns a limited, public view of one order when both the reference and the
// phone number match. Requiring both prevents guessing other people's orders.
router.get(
  "/track",
  ah(async (req, res) => {
    const reference = String(req.query.reference || "").trim().toUpperCase();
    const phoneDigits = String(req.query.phone || "").replace(/\D/g, "");
    if (!reference || !phoneDigits) {
      return res.status(400).json({ error: "Order reference and phone number are required." });
    }
    const row = await db.get("SELECT * FROM orders WHERE UPPER(reference) = ?", reference);
    if (!row || row.phone.replace(/\D/g, "") !== phoneDigits) {
      return res
        .status(404)
        .json({ error: "No matching order found. Check the reference and phone number." });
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
  })
);

// PATCH /api/orders/:id   (staff) { status }
router.patch(
  "/:id",
  requireAuth,
  ah(async (req, res) => {
    const id = Number(req.params.id);
    const status = req.body.status;
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({ error: "Invalid status." });
    }
    const row = await db.get(
      "UPDATE orders SET status = ? WHERE id = ? RETURNING *",
      status,
      id
    );
    if (!row) return res.status(404).json({ error: "Order not found." });
    res.json(serialize(row));
  })
);

export default router;
