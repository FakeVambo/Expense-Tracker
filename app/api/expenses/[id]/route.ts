import { db } from "@/db";
import { expenses } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const expenseId = parseInt(id);

    const updatedExpense = await db
      .update(expenses)
      .set({
        ...body,
        reportedAmount: body.reportedAmount ?? body.amount,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(expenses.id, expenseId))
      .returning();

    return NextResponse.json(updatedExpense[0]);
  } catch (error) {
    console.error("Update Expense Error:", error);
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const expenseId = parseInt(id);
  try {
    await db.delete(expenses).where(eq(expenses.id, expenseId));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
