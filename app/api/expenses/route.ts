import { db } from "@/db";
import { expenses } from "@/db/schema";
import { requireApiUser } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const shop = searchParams.get("shop");
  const category = searchParams.get("category");
  const date = searchParams.get("date");

  try {
    const conditions = [eq(expenses.userId, auth.user.id)];
    if (month) conditions.push(eq(expenses.month, month));
    if (shop) conditions.push(eq(expenses.shop, shop));
    if (category) conditions.push(eq(expenses.category, category));
    if (date) conditions.push(eq(expenses.date, date));

    const allExpenses = await db
      .select()
      .from(expenses)
      .where(and(...conditions))
      .orderBy(expenses.date);

    return NextResponse.json(allExpenses);
  } catch (error) {
    console.error("Expenses Error:", error);
    return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const data = await req.json();
    const amount = Number(data?.amount);
    const reportedAmount =
      data?.reportedAmount !== undefined && data?.reportedAmount !== null
        ? Number(data.reportedAmount)
        : amount;

    if (
      typeof data?.date !== "string" ||
      typeof data?.category !== "string" ||
      !data.category.trim() ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      !Number.isFinite(reportedAmount) ||
      reportedAmount < 0
    ) {
      return NextResponse.json({ error: "Invalid expense payload" }, { status: 422 });
    }

    const month = typeof data.month === "string" && data.month ? data.month : data.date.slice(0, 7);
    const shop = typeof data.shop === "string" && data.shop.trim() ? data.shop.trim() : "N/A";
    const item = typeof data.item === "string" && data.item.trim() ? data.item.trim() : data.category.trim();
    const notes = typeof data.notes === "string" ? data.notes.trim() || null : null;

    const [newExpense] = await db
      .insert(expenses)
      .values({
        userId: auth.user.id,
        date: data.date,
        month,
        shop,
        item,
        category: data.category.trim(),
        amount,
        reportedAmount,
        notes,
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newExpense);
  } catch (error) {
    console.error("Create Expense Error:", error);
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}
