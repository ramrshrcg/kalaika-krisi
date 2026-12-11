// Generates the frontend fallback catalogue (src/data/products.ts) from the
// backend seed so the two never drift. Run from the server folder:
//   node scripts/gen-fallback.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { SEED_PRODUCTS } from "../src/seed-products.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(__dirname, "../../src/data/products.ts");

const items = SEED_PRODUCTS.map((p, i) => ({
  id: i + 1,
  name: p.name,
  price: p.price,
  unit: p.unit,
  image: p.image,
  category: p.category,
  tag: p.tag,
  isCatchWeight: !!p.isCatchWeight,
  estimatedWeight: p.estimatedWeight ?? null,
  uin: p.uin ?? null,
  description: p.description,
  stock: p.stock,
  active: true,
}));

const body = `import type { Product } from "@/services/api";

// AUTO-GENERATED from server/src/seed-products.js (node scripts/gen-fallback.mjs).
// Bundled fallback catalogue so the storefront is never empty if the API is down.
export const FALLBACK_PRODUCTS: Product[] = ${JSON.stringify(items, null, 2)};
`;

writeFileSync(out, body);
console.log(`[gen-fallback] wrote ${items.length} products to ${out}`);
