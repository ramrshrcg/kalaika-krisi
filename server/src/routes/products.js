import { Router } from "express";
import { db } from "../db.js";
import { requireAuth } from "../auth.js";
import { ah } from "../http.js";

const router = Router();

function serialize(row) {
  return {
    ...row,
    isCatchWeight: !!row.isCatchWeight,
    active: !!row.active,
  };
}

function cleanInput(body) {
  return {
    name: String(body.name || "").trim(),
    price: Math.max(0, Math.round(Number(body.price) || 0)),
    unit: String(body.unit || "").trim(),
    image: String(body.image || "").trim(),
    category: String(body.category || "Produce").trim(),
    tag: String(body.tag || "").trim(),
    isCatchWeight: body.isCatchWeight ? 1 : 0,
    estimatedWeight:
      body.estimatedWeight === null || body.estimatedWeight === undefined || body.estimatedWeight === ""
        ? null
        : Number(body.estimatedWeight),
    uin: body.uin ? String(body.uin).trim() : null,
    description: String(body.description || "").trim(),
    stock: Math.max(0, Math.round(Number(body.stock) || 0)),
    active: body.active === undefined ? 1 : body.active ? 1 : 0,
  };
}

// GET /api/products          -> public, active products only
// GET /api/products?all=1    -> staff, all products (requires auth)
router.get(
  "/",
  ah(async (req, res) => {
    if (req.query.all === "1") {
      const header = req.headers.authorization || "";
      if (!header.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Unauthorized." });
      }
      const token = header.slice(7);
      const session = await db.get(
        'SELECT "userId", "expiresAt" FROM sessions WHERE token = ?',
        token
      );
      if (!session || Number(session.expiresAt) < Date.now()) {
        return res.status(401).json({ error: "Unauthorized." });
      }
      const rows = await db.all("SELECT * FROM products ORDER BY id DESC");
      return res.json(rows.map(serialize));
    }
    const rows = await db.all("SELECT * FROM products WHERE active = 1 ORDER BY id ASC");
    res.json(rows.map(serialize));
  })
);

// GET /api/products/:id
router.get(
  "/:id",
  ah(async (req, res) => {
    const row = await db.get("SELECT * FROM products WHERE id = ?", Number(req.params.id));
    if (!row) return res.status(404).json({ error: "Product not found." });
    res.json(serialize(row));
  })
);

// POST /api/products   (staff)
router.post(
  "/",
  requireAuth,
  ah(async (req, res) => {
    const p = cleanInput(req.body);
    if (!p.name || p.price <= 0) {
      return res.status(400).json({ error: "Name and a valid price are required." });
    }
    const row = await db.get(
      `INSERT INTO products
        (name, price, unit, image, category, tag, "isCatchWeight", "estimatedWeight", uin, description, stock, active)
       VALUES
        (@name, @price, @unit, @image, @category, @tag, @isCatchWeight, @estimatedWeight, @uin, @description, @stock, @active)
       RETURNING *`,
      p
    );
    res.status(201).json(serialize(row));
  })
);

// PUT /api/products/:id   (staff)
router.put(
  "/:id",
  requireAuth,
  ah(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await db.get("SELECT * FROM products WHERE id = ?", id);
    if (!existing) return res.status(404).json({ error: "Product not found." });
    const p = cleanInput({
      ...existing,
      isCatchWeight: !!existing.isCatchWeight,
      active: !!existing.active,
      ...req.body,
    });
    const row = await db.get(
      `UPDATE products SET
         name=@name, price=@price, unit=@unit, image=@image, category=@category,
         tag=@tag, "isCatchWeight"=@isCatchWeight, "estimatedWeight"=@estimatedWeight,
         uin=@uin, description=@description, stock=@stock, active=@active
       WHERE id=@id RETURNING *`,
      { ...p, id }
    );
    res.json(serialize(row));
  })
);

// DELETE /api/products/:id   (staff)
router.delete(
  "/:id",
  requireAuth,
  ah(async (req, res) => {
    const id = Number(req.params.id);
    const info = await db.run("DELETE FROM products WHERE id = ?", id);
    if (info.changes === 0) return res.status(404).json({ error: "Product not found." });
    res.json({ ok: true });
  })
);

export default router;
