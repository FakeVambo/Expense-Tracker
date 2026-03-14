import { db } from './db';
import { sql } from 'drizzle-orm';

async function setup() {
  try {
    console.log("Creating income table...");
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS income (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        month TEXT NOT NULL,
        source TEXT NOT NULL,
        amount REAL NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL
      )
    `);
    console.log("Income table created successfully!");
  } catch (err) {
    console.error("Setup failed:", err);
  }
}

setup();
