import { db } from "@/db";
import { income } from "@/db/schema";
import { requireApiUser } from "@/lib/auth";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const incomeId = Number(id);
    if (!Number.isInteger(incomeId) || incomeId <= 0) {
      return NextResponse.json({ error: "Invalid income ID" }, { status: 400 });
    }

    const body = await req.json();
    const amount = Number(body?.amount);
    const reportedAmount =
      body?.reportedAmount !== undefined && body?.reportedAmount !== null
        ? Number(body.reportedAmount)
        : amount;

    if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(reportedAmount) || reportedAmount < 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 422 });
    }

    const updates: Partial<typeof income.$inferInsert> = {
      amount,
      reportedAmount,
    };
    const source = typeof body.source === "string" ? body.source.trim() : typeof body.shop === "string" ? body.shop.trim() : "";
    if (source) updates.source = source;
    if (typeof body.notes === "string") updates.notes = body.notes.trim() || null;
    if (typeof body.date === "string" && body.date) updates.date = body.date;
    if (typeof body.month === "string" && body.month) updates.month = body.month;

    const updatedIncome = await db
      .update(income)
      .set(updates)
      .where(and(eq(income.id, incomeId), eq(income.userId, auth.user.id)))
      .returning();

    if (updatedIncome.length === 0) {
      return NextResponse.json({ error: "Income record not found" }, { status: 404 });
    }

    return NextResponse.json(updatedIncome[0]);
  } catch (error) {
    console.error("Update Income Error:", error);
    return NextResponse.json({ error: "Failed to update income" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const incomeId = Number(id);
    if (!Number.isInteger(incomeId) || incomeId <= 0) {
      return NextResponse.json({ error: "Invalid income ID" }, { status: 400 });
    }

    const deleted = await db
      .delete(income)
      .where(and(eq(income.id, incomeId), eq(income.userId, auth.user.id)))
      .returning({ id: income.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Income record not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
