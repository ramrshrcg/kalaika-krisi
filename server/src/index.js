import "dotenv/config";
import express from "express";
import cors from "cors";
import { initDatabase, seedDatabase } from "./db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import inquiryRoutes from "./routes/inquiries.js";

const app = express();
app.use(express.json({ limit: "1mb" }));

// CORS: allow the configured frontend origins.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / tools with no Origin header (curl, mobile apps).
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

// Health check.
app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "kalika-krishi-api", time: new Date().toISOString() });
});

// Public farm contact details for the frontend.
app.get("/api/config", (req, res) => {
  res.json({
    whatsapp: process.env.FARM_WHATSAPP || "",
    phone: process.env.FARM_PHONE || "",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/inquiries", inquiryRoutes);

// 404 for unknown API routes.
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found." });
});

// Central error handler.
app.use((err, req, res, next) => {
  if (err && err.message === "Not allowed by CORS") {
    return res.status(403).json({ error: "Origin not allowed." });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
});

const PORT = Number(process.env.PORT) || 4000;

// Initialise the database (schema + seed) before accepting requests.
initDatabase()
  .then(() => seedDatabase())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[kalika-krishi-api] listening on http://localhost:${PORT}`);
      console.log(`[kalika-krishi-api] allowed origins: ${allowedOrigins.join(", ")}`);
    });
  })
  .catch((err) => {
    console.error("[kalika-krishi-api] failed to start:", err);
    process.exit(1);
  });
