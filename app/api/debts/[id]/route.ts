import { db } from "@/db";
import { debts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const debtId = parseInt(id);
  try {
    const { settled } = await req.json();
    await db.update(debts).set({ settled: settled ? 1 : 0 }).where(eq(debts.id, debtId));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to update debt" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const debtId = parseInt(id);
  try {
    await db.delete(debts).where(eq(debts.id, debtId));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete debt" }, { status: 500 });
  }
}
