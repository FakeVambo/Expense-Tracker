import { db } from "@/db";
import { debts } from "@/db/schema";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const allDebts = await db.select().from(debts).orderBy(desc(debts.date));
    return NextResponse.json(allDebts);
    } catch {
      return NextResponse.json({ error: "Failed to fetch debts" }, { status: 500 });
    }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const [newDebt] = await db
      .insert(debts)
      .values({
        ...data,
        createdAt: new Date().toISOString(),
      })
      .returning();
    return NextResponse.json(newDebt);
    } catch {
      return NextResponse.json({ error: "Failed to create debt" }, { status: 500 });
    }
}
