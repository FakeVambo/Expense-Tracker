import { db } from "@/db";
import { income } from "@/db/schema";
import { requireApiUser } from "@/lib/auth";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { format } from "date-fns";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month") || format(new Date(), "yyyy-MM");

  try {
    const data = await db
      .select()
      .from(income)
      .where(and(eq(income.userId, auth.user.id), eq(income.month, month)));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to fetch income" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const amount = Number(body?.amount);
    const reportedAmount =
      body?.reportedAmount !== undefined && body?.reportedAmount !== null
        ? Number(body.reportedAmount)
        : amount;
    const source = typeof body?.source === "string" ? body.source.trim() : "";
    const date = typeof body?.date === "string" ? body.date : "";

    if (
      !source ||
      !date ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      !Number.isFinite(reportedAmount) ||
      reportedAmount < 0
    ) {
      return NextResponse.json({ error: "Invalid income payload" }, { status: 422 });
    }

    const month = typeof body.month === "string" && body.month ? body.month : date.slice(0, 7);
    const notes = typeof body.notes === "string" ? body.notes.trim() || null : null;

    const newIncome = await db
      .insert(income)
      .values({
        userId: auth.user.id,
        source,
        amount,
        reportedAmount,
        date,
        month,
        notes,
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newIncome);
  } catch (error) {
    console.error("Error creating income:", error);
    return NextResponse.json({ error: "Failed to create income" }, { status: 500 });
  }
}
