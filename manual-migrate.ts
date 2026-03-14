import { db } from './db';
import { sql } from 'drizzle-orm';

async function migrate() {
  try {
    console.log("Starting manual migration...");
    
    console.log("Adding reported_amount to expenses...");
    await db.run(sql`ALTER TABLE expenses ADD COLUMN reported_amount REAL NOT NULL DEFAULT 0`);
    await db.run(sql`UPDATE expenses SET reported_amount = amount`);
    console.log("Success: expenses updated.");

    console.log("Adding reported_amount to income...");
    await db.run(sql`ALTER TABLE income ADD COLUMN reported_amount REAL NOT NULL DEFAULT 0`);
    await db.run(sql`UPDATE income SET reported_amount = amount`);
    console.log("Success: income updated.");

    console.log("Migration complete!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
}

migrate();
