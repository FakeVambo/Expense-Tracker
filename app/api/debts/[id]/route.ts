import { db } from "@/db";
import { debts } from "@/db/schema";
import { requireApiUser } from "@/lib/auth";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  const debtId = Number(id);
  if (!Number.isInteger(debtId) || debtId <= 0) {
    return NextResponse.json({ error: "Invalid debt ID" }, { status: 400 });
  }

  try {
    const { settled } = await req.json();
    const updated = await db
      .update(debts)
      .set({ settled: settled ? 1 : 0 })
      .where(and(eq(debts.id, debtId), eq(debts.userId, auth.user.id)))
      .returning({ id: debts.id });

    if (updated.length === 0) {
      return NextResponse.json({ error: "Debt not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to update debt" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  const debtId = Number(id);
  if (!Number.isInteger(debtId) || debtId <= 0) {
    return NextResponse.json({ error: "Invalid debt ID" }, { status: 400 });
  }

  try {
    const deleted = await db
      .delete(debts)
      .where(and(eq(debts.id, debtId), eq(debts.userId, auth.user.id)))
      .returning({ id: debts.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Debt not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete debt" }, { status: 500 });
  }
}
