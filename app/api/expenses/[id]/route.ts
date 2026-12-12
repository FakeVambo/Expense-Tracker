import { db } from "@/db";
import { expenses } from "@/db/schema";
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
    const expenseId = Number(id);
    if (!Number.isInteger(expenseId) || expenseId <= 0) {
      return NextResponse.json({ error: "Invalid expense ID" }, { status: 400 });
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

    const updates: Partial<typeof expenses.$inferInsert> = {
      amount,
      reportedAmount,
    };
    if (typeof body.category === "string" && body.category.trim()) updates.category = body.category.trim();
    if (typeof body.shop === "string") updates.shop = body.shop.trim() || "N/A";
    if (typeof body.item === "string") updates.item = body.item.trim() || "Expense";
    if (typeof body.notes === "string") updates.notes = body.notes.trim() || null;
    if (typeof body.date === "string" && body.date) updates.date = body.date;
    if (typeof body.month === "string" && body.month) updates.month = body.month;

    const updatedExpense = await db
      .update(expenses)
      .set(updates)
      .where(and(eq(expenses.id, expenseId), eq(expenses.userId, auth.user.id)))
      .returning();

    if (updatedExpense.length === 0) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    return NextResponse.json(updatedExpense[0]);
  } catch (error) {
    console.error("Update Expense Error:", error);
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  const expenseId = Number(id);
  if (!Number.isInteger(expenseId) || expenseId <= 0) {
    return NextResponse.json({ error: "Invalid expense ID" }, { status: 400 });
  }

  try {
    const deleted = await db
      .delete(expenses)
      .where(and(eq(expenses.id, expenseId), eq(expenses.userId, auth.user.id)))
      .returning({ id: expenses.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
