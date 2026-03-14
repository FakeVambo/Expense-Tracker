import { db } from './db';
import { sql } from 'drizzle-orm';

async function check() {
  try {
    const result = await db.run(sql`SELECT name FROM sqlite_master WHERE type='table' AND name='income'`);
    console.log("Income table check result:", result);
  } catch (err) {
    console.error("Check failed:", err);
  }
}

check();
