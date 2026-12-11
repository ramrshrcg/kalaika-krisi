// Standalone seeding: `npm run seed`
// Safe to run repeatedly — it only inserts what is missing.
import "dotenv/config";
import { seedDatabase } from "./db.js";

seedDatabase();
console.log("[seed] Done.");
