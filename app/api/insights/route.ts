import { db } from "@/db";
import { expenses, income, monthlyBudgets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { differenceInDays, endOfMonth, parseISO, format } from "date-fns";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month") || format(new Date(), "yyyy-MM");

  try {
    // 1. Income aggregation
    const incomeData = await db.select()
      .from(income)
      .where(eq(income.month, month));
    
    const totalIncomeReal = incomeData.reduce((sum, i) => sum + i.amount, 0);
    const totalIncomeHome = incomeData.reduce((sum, i) => sum + i.reportedAmount, 0);

    // 2. Initial Budget (as fallback or addition)
    const budgetRes = await db.query.monthlyBudgets.findFirst({
      where: eq(monthlyBudgets.month, month),
    });
    
    // We assume initial budget is fully "Home" visible
    const budgetAmount = budgetRes?.amountReceived || 0;
    const totalReceivedReal = totalIncomeReal || budgetAmount;
    const totalReceivedHome = totalIncomeHome || budgetAmount;

    // 3. Daily Expenses
    const dailyExpensesRes = await db.select()
      .from(expenses)
      .where(eq(expenses.month, month));
    
    const totalSpentReal = dailyExpensesRes.reduce((sum, e) => sum + e.amount, 0);
    const totalSpentHome = dailyExpensesRes.reduce((sum, e) => sum + e.reportedAmount, 0);

    const remainingReal = totalReceivedReal - totalSpentReal;
    const remainingHome = totalReceivedHome - totalSpentHome;
    
    const savingsRateReal = totalReceivedReal > 0 ? (remainingReal / totalReceivedReal) * 100 : 0;
    const savingsRateHome = totalReceivedHome > 0 ? (remainingHome / totalReceivedHome) * 100 : 0;

    // 4. Time insights
    const today = new Date();
    const isCurrentMonth = format(today, "yyyy-MM") === month;
    const lastDay = endOfMonth(parseISO(`${month}-01`));
    const daysLeft = isCurrentMonth 
      ? differenceInDays(lastDay, today) + 1 
      : 0;

    const suggestedDailyLimitReal = daysLeft > 0 ? Math.max(0, remainingReal / daysLeft) : 0;
    const suggestedDailyLimitHome = daysLeft > 0 ? Math.max(0, remainingHome / daysLeft) : 0;

    // 5. Today's spending
    const todayStr = format(today, "yyyy-MM-dd");
    const todaySpentReal = dailyExpensesRes
      .filter(e => e.date === todayStr)
      .reduce((sum, e) => sum + e.amount, 0);
    const todaySpentHome = dailyExpensesRes
      .filter(e => e.date === todayStr)
      .reduce((sum, e) => sum + e.reportedAmount, 0);

    // 6. Aggregates (using Real amounts for charts by default, can be toggled in UI)
    const spendByCategoryMapReal: Record<string, number> = {};
    const spendByCategoryMapHome: Record<string, number> = {};

    dailyExpensesRes.forEach(e => {
      spendByCategoryMapReal[e.category] = (spendByCategoryMapReal[e.category] || 0) + e.amount;
      spendByCategoryMapHome[e.category] = (spendByCategoryMapHome[e.category] || 0) + e.reportedAmount;
    });

    const spendByCategoryReal = Object.entries(spendByCategoryMapReal).map(([category, total]) => ({ category, total }));
    const spendByCategoryHome = Object.entries(spendByCategoryMapHome).map(([category, total]) => ({ category, total }));

    // 7. Dynamic Insights (using Real data)
    const insights: string[] = [];
    const topCategoryReal = spendByCategoryReal.sort((a, b) => b.total - a.total)[0] || null;
    
    if (topCategoryReal) insights.push(`${topCategoryReal.category} is your biggest category (₹${topCategoryReal.total.toFixed(0)}).`);
    
    if (totalReceivedReal > 0) {
      if (remainingReal < 0) insights.push(`Real balance: 你已经超支 ₹${Math.abs(remainingReal).toFixed(0)}!`);
      else if (savingsRateReal > 50) insights.push(`Outstanding! You saved ${savingsRateReal.toFixed(0)}% of your real income.`);
    }

    return NextResponse.json({
      real: {
        totalReceived: totalReceivedReal,
        totalSpent: totalSpentReal,
        remaining: remainingReal,
        savingsRate: savingsRateReal,
        suggestedDailyLimit: suggestedDailyLimitReal,
        todaySpent: todaySpentReal,
        spendByCategory: spendByCategoryReal,
      },
      home: {
        totalReceived: totalReceivedHome,
        totalSpent: totalSpentHome,
        remaining: remainingHome,
        savingsRate: savingsRateHome,
        suggestedDailyLimit: suggestedDailyLimitHome,
        todaySpent: todaySpentHome,
        spendByCategory: spendByCategoryHome,
      },
      insights
    });
  } catch (error) {
    console.error("Insights Error:", error);
    return NextResponse.json({ error: "Failed to fetch insights" }, { status: 500 });
  }
}
