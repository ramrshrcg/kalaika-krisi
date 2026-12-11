// Standalone seeding: `npm run seed`
// Safe to run repeatedly — it only inserts what is missing.
import "dotenv/config";
import { initDatabase, seedDatabase } from "./db.js";

await initDatabase();
await seedDatabase();
console.log("[seed] Done.");
process.exit(0);
