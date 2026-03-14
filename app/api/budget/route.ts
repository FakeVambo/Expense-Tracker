import { db } from "@/db";
import { monthlyBudgets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  
  if (!month) return NextResponse.json({ error: "Month is required" }, { status: 400 });

  try {
    const budget = await db.query.monthlyBudgets.findFirst({
      where: eq(monthlyBudgets.month, month),
    });
    return NextResponse.json(budget || { amountReceived: 0 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch budget" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { month, amount_received } = await req.json();
    if (!month || amount_received === undefined) {
      return NextResponse.json({ error: "Month and amount_received are required" }, { status: 400 });
    }

    const existing = await db.query.monthlyBudgets.findFirst({
      where: eq(monthlyBudgets.month, month),
    });

    if (existing) {
      const updated = await db
        .update(monthlyBudgets)
        .set({ amountReceived: amount_received })
        .where(eq(monthlyBudgets.month, month))
        .returning();
      return NextResponse.json(updated[0]);
    } else {
      const inserted = await db
        .insert(monthlyBudgets)
        .values({
          month,
          amountReceived: amount_received,
          createdAt: new Date().toISOString(),
        })
        .returning();
      return NextResponse.json(inserted[0]);
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to save budget" }, { status: 500 });
  }
}
