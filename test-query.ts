import { db } from './db';
import { expenses } from './db/schema';
import { eq, and } from 'drizzle-orm';

async function testQuery() {
  const month = new Date().toISOString().slice(0, 7);
  console.log(`Testing query for month: ${month}`);
  
  try {
    const conditions = [];
    conditions.push(eq(expenses.month, month));

    console.log("Executing select...");
    const allExpenses = await db
      .select()
      .from(expenses)
      .where(and(...conditions))
      .orderBy(expenses.date);

    console.log("Success! Found records:", allExpenses.length);
    if (allExpenses.length > 0) {
      console.log("First record:", JSON.stringify(allExpenses[0], null, 2));
    }
  } catch (error) {
    console.error("Query failed:", error);
  }
}

testQuery();
