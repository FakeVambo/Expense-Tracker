import { db } from "@/db";
import { monthlyBudgets } from "@/db/schema";
import { requireApiUser } from "@/lib/auth";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");

  if (!month) return NextResponse.json({ error: "Month is required" }, { status: 400 });

  try {
    const budget = await db.query.monthlyBudgets.findFirst({
      where: and(eq(monthlyBudgets.userId, auth.user.id), eq(monthlyBudgets.month, month)),
    });
    return NextResponse.json(budget || { amountReceived: 0 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch budget" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { month, amount_received } = await req.json();
    const amountReceived = Number(amount_received);
    if (typeof month !== "string" || !month || !Number.isFinite(amountReceived) || amountReceived < 0) {
      return NextResponse.json({ error: "Valid month and amount_received are required" }, { status: 400 });
    }

    const existing = await db.query.monthlyBudgets.findFirst({
      where: and(eq(monthlyBudgets.userId, auth.user.id), eq(monthlyBudgets.month, month)),
    });

    if (existing) {
      const updated = await db
        .update(monthlyBudgets)
        .set({ amountReceived })
        .where(and(eq(monthlyBudgets.id, existing.id), eq(monthlyBudgets.userId, auth.user.id)))
        .returning();
      return NextResponse.json(updated[0]);
    } else {
      const inserted = await db
        .insert(monthlyBudgets)
        .values({
          userId: auth.user.id,
          month,
          amountReceived,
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
