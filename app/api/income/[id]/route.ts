import { db } from "@/db";
import { income } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const incomeId = parseInt(id);

    const updatedIncome = await db
      .update(income)
      .set({
        ...body,
        reportedAmount: body.reportedAmount ?? body.amount,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(income.id, incomeId))
      .returning();

    return NextResponse.json(updatedIncome[0]);
  } catch (error) {
    console.error("Update Income Error:", error);
    return NextResponse.json({ error: "Failed to update income" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const incomeId = parseInt(id);
    await db.delete(income).where(eq(income.id, incomeId));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
