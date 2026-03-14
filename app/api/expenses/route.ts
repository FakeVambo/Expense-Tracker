import { db } from "@/db";
import { expenses } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const shop = searchParams.get("shop");
  const category = searchParams.get("category");
  const date = searchParams.get("date");

  try {
    const conditions = [];
    if (month) conditions.push(eq(expenses.month, month));
    if (shop) conditions.push(eq(expenses.shop, shop));
    if (category) conditions.push(eq(expenses.category, category));
    if (date) conditions.push(eq(expenses.date, date));

    const allExpenses = await db
      .select()
      .from(expenses)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(expenses.date);

    return NextResponse.json(allExpenses);
    } catch (error) {
      console.error("Expenses Error:", error);
      return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 });
    }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const [newExpense] = await db
      .insert(expenses)
      .values({
        ...data,
        reportedAmount: data.reportedAmount ?? data.amount,
        createdAt: new Date().toISOString(),
      })
      .returning();
    return NextResponse.json(newExpense);
    } catch {
      return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
    }
}
