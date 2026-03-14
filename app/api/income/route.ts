import { db } from "@/db";
import { income } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { format } from "date-fns";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month") || format(new Date(), "yyyy-MM");

  try {
    const data = await db.select()
      .from(income)
      .where(eq(income.month, month));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to fetch income" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { source, amount, reportedAmount, date, month, notes } = body;

    const newIncome = await db.insert(income).values({
      source,
      amount,
      reportedAmount: reportedAmount ?? amount,
      date,
      month,
      notes,
      createdAt: new Date().toISOString(),
    }).returning();

    return NextResponse.json(newIncome);
  } catch (error) {
    console.error("Error creating income:", error);
    return NextResponse.json({ error: "Failed to create income" }, { status: 500 });
  }
}
