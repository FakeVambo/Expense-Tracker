import { db } from "@/db";
import { expenses, income, monthlyBudgets } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { differenceInDays, endOfMonth, parseISO, format } from "date-fns";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month") || format(new Date(), "yyyy-MM");

  try {
    // 1. Total Income
    const incomeRes = await db.select({ total: sql<number>`sum(amount)` })
      .from(income)
      .where(eq(income.month, month));
    const totalIncome = Number(incomeRes[0]?.total || 0);

    // 2. Initial Budget (as fallback or addition)
    const budgetRes = await db.query.monthlyBudgets.findFirst({
      where: eq(monthlyBudgets.month, month),
    });
    const totalReceived = totalIncome || budgetRes?.amountReceived || 0;

    // 3. Daily Expenses
    const dailyExpensesRes = await db.select()
      .from(expenses)
      .where(eq(expenses.month, month));
    const totalSpentDaily = dailyExpensesRes.reduce((sum, e) => sum + e.amount, 0);

    const totalSpent = totalSpentDaily;
    const remaining = totalReceived - totalSpent;
    const savingsRate = totalReceived > 0 ? ((totalReceived - totalSpent) / totalReceived) * 100 : 0;

    // 4. Time insights
    const today = new Date();
    const isCurrentMonth = format(today, "yyyy-MM") === month;
    const lastDay = endOfMonth(parseISO(`${month}-01`));
    const daysLeft = isCurrentMonth 
      ? differenceInDays(lastDay, today) + 1 
      : 0;

    const suggestedDailyLimit = daysLeft > 0 ? Math.max(0, remaining / daysLeft) : 0;

    // 5. Today's spending
    const todayStr = format(today, "yyyy-MM-dd");
    const todaySpent = dailyExpensesRes
      .filter(e => e.date === todayStr)
      .reduce((sum, e) => sum + e.amount, 0);

    // 6. Aggregates
    const spendByShopMap: Record<string, number> = {};
    const spendByCategoryMap: Record<string, number> = {};

    dailyExpensesRes.forEach(e => {
      spendByShopMap[e.shop] = (spendByShopMap[e.shop] || 0) + e.amount;
      spendByCategoryMap[e.category] = (spendByCategoryMap[e.category] || 0) + e.amount;
    });

    const spendByShop = Object.entries(spendByShopMap).map(([shop, total]) => ({ shop, total }));
    const spendByCategory = Object.entries(spendByCategoryMap).map(([category, total]) => ({ category, total }));

    const topShop = spendByShop.sort((a, b) => b.total - a.total)[0] || null;
    const topCategory = spendByCategory.sort((a, b) => b.total - a.total)[0] || null;

    // 7. Dynamic Insights
    const insights: string[] = [];
    if (topShop) insights.push(`You spent ₹${topShop.total.toFixed(0)} at ${topShop.shop} this month.`);
    if (topCategory) insights.push(`${topCategory.category} is your biggest category (₹${topCategory.total.toFixed(0)}).`);
    
    if (totalReceived > 0) {
      if (remaining < 0) insights.push(`You are ₹${Math.abs(remaining).toFixed(0)} over budget!`);
      else if (remaining < totalReceived * 0.1) insights.push(`Budget alert: less than 10% remaining!`);
      else if (savingsRate > 50) insights.push(`Excellent! You've saved ${savingsRate.toFixed(0)}% of your income.`);
    }

    if (insights.length === 0) {
      insights.push("Start adding expenses to see personalized insights.");
    }

    return NextResponse.json({
      totalReceived,
      totalIncome,
      totalSpent,
      remaining,
      savingsRate,
      daysLeft,
      suggestedDailyLimit,
      todaySpent,
      spendByShop,
      spendByCategory,
      topShop,
      topCategory,
      insights
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch insights" }, { status: 500 });
  }
}
