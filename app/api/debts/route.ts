import { db } from "@/db";
import { debts } from "@/db/schema";
import { requireApiUser } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const allDebts = await db
      .select()
      .from(debts)
      .where(eq(debts.userId, auth.user.id))
      .orderBy(desc(debts.date));
    return NextResponse.json(allDebts);
  } catch {
    return NextResponse.json({ error: "Failed to fetch debts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const data = await req.json();
    const type = data?.type === "borrowed" || data?.type === "lent" ? data.type : null;
    const person = typeof data?.person === "string" ? data.person.trim() : "";
    const amount = Number(data?.amount);
    const date = typeof data?.date === "string" ? data.date : "";
    const description = typeof data?.description === "string" ? data.description.trim() || null : null;

    if (!type || !person || !date || !Number.isFinite(amount) || amount < 0) {
      return NextResponse.json({ error: "Invalid debt payload" }, { status: 422 });
    }

    const [newDebt] = await db
      .insert(debts)
      .values({
        userId: auth.user.id,
        type,
        person,
        amount,
        description,
        date,
        settled: 0,
        createdAt: new Date().toISOString(),
      })
      .returning();
    return NextResponse.json(newDebt);
  } catch {
    return NextResponse.json({ error: "Failed to create debt" }, { status: 500 });
  }
}
