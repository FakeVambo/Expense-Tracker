import { db } from './db';
import { expenses } from './db/schema';
import { sql } from 'drizzle-orm';

async function diagnose() {
  try {
    console.log("Checking database connection...");
    const result = await db.run(sql`SELECT 1`);
    console.log("Connection successful:", result);

    console.log("Checking expenses table schema...");
    const tableInfo: any = await db.run(sql`PRAGMA table_info(expenses)`);
    const columnNames = tableInfo.rows.map((row: any) => row[1]);
    console.log("Columns in expenses:", columnNames.join(", "));

    console.log("Checking income table schema...");
    const incomeInfo: any = await db.run(sql`PRAGMA table_info(income)`);
    const incomeColumns = incomeInfo.rows.map((row: any) => row[1]);
    console.log("Columns in income:", incomeColumns.join(", "));
  } catch (error) {
    console.error("Diagnosis failed:", error);
  }
}

diagnose();
