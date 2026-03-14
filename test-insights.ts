import { db } from './db';
import { expenses, income, monthlyBudgets } from './db/schema';
import { eq, and } from 'drizzle-orm';
import { differenceInDays, endOfMonth, parseISO, format } from 'date-fns';

async function testInsights() {
  const month = new Date().toISOString().slice(0, 7);
  console.log(`Testing insights for month: ${month}`);
  
  try {
    const [allIncome, allExpenses, budget] = await Promise.all([
      db.select().from(income).where(eq(income.month, month)),
      db.select().from(expenses).where(eq(expenses.month, month)),
      db.select().from(monthlyBudgets).where(eq(monthlyBudgets.month, month)).limit(1)
    ]);

    const calculate = (inc: any[], exp: any[], budgetAmount: number, isReal: boolean) => {
      const field = isReal ? 'amount' : 'reportedAmount';
      const totalIncome = inc.reduce((sum, item) => sum + item[field], 0);
      const totalSpent = exp.reduce((sum, item) => sum + item[field], 0);
      const amountReceived = budgetAmount || totalIncome;
      const remaining = amountReceived - totalSpent;
      const savingsRate = amountReceived > 0 ? (remaining / amountReceived) * 100 : 0;
      
      const today = new Date();
      const lastDay = endOfMonth(today);
      const daysRemaining = Math.max(1, differenceInDays(lastDay, today) + 1);
      const suggestedDailyLimit = Math.max(0, remaining / daysRemaining);

      return { totalReceived: amountReceived, totalSpent, remaining, savingsRate, suggestedDailyLimit };
    };

    const budgetAmount = budget[0]?.amountReceived || 0;
    const real = calculate(allIncome, allExpenses, budgetAmount, true);
    const home = calculate(allIncome, allExpenses, budgetAmount, false);

    console.log("Real Insights:", JSON.stringify(real, null, 2));
    console.log("Home Insights:", JSON.stringify(home, null, 2));
    console.log("Success!");
  } catch (error) {
    console.error("Insights calculation failed:", error);
  }
}

testInsights();
