"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { 
  Wallet, 
  TrendingDown, 
  CreditCard, 
  Plus,
  PieChart as PieChartIcon,
  ArrowRight,
  TrendingUp,
  Eye,
  EyeOff
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { StatCard } from "@/components/StatCard";
import { GlassCard } from "@/components/GlassCard";
import { ExpenseRow } from "@/components/ExpenseRow";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip
} from "recharts";
import { cn } from "@/lib/utils";
import Link from "next/link";
interface Record {
  id: number;
  date: string;
  amount: number;
  reportedAmount: number;
  type: "expense" | "income";
  shop: string;
  category: string;
  item: string;
  notes?: string;
}

interface InsightMode {
  totalReceived: number;
  totalSpent: number;
  remaining: number;
  savingsRate: number;
  suggestedDailyLimit: number;
  todaySpent: number;
  spendByCategory: { category: string; total: number }[];
}

interface DashboardData {
  real: InsightMode;
  home: InsightMode;
  insights: string[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [mode, setMode] = useState<"real" | "home">("real");
  const [recentExpenses, setRecentExpenses] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const month = format(new Date(), "yyyy-MM");

  useEffect(() => {
    async function fetchData() {
      try {
        const [insightsRes, expensesRes] = await Promise.all([
          fetch(`/api/insights?month=${month}`),
          fetch(`/api/expenses?month=${month}`)
        ]);
        
        const insights = await insightsRes.json();
        const expensesData = await expensesRes.json();
        
        setData(insights);
        setRecentExpenses(Array.isArray(expensesData) ? expensesData.slice(-5).reverse() : []);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [month]);

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-white/5 rounded-xl" />)}
    </div>
    <div className="h-64 bg-white/5 rounded-xl" />
  </div>;

  const activeData = data?.[mode] || {
    totalReceived: 0,
    totalSpent: 0,
    remaining: 0,
    savingsRate: 0,
    suggestedDailyLimit: 0,
    todaySpent: 0,
    spendByCategory: []
  };

  const totalReceived = activeData.totalReceived;
  const remaining = activeData.remaining;
  const remainingPercent = totalReceived > 0 ? (remaining / totalReceived) * 100 : 100;
  const balanceColor = mode === "home" ? "text-secondary" : (remainingPercent > 50 ? "text-green-400" : remainingPercent > 20 ? "text-yellow-400" : "text-red-400");

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Dashboard</h1>
          <p className="text-white/40">{format(new Date(), "MMMM yyyy")}</p>
        </div>
        
        <div className={cn(
          "flex items-center gap-3 px-4 py-2 rounded-2xl border transition-all duration-500",
          mode === "real" ? "bg-white/5 border-white/10" : "bg-secondary/10 border-secondary/30 glow-secondary"
        )}>
          <div className="flex items-center gap-2">
            {mode === "real" ? <Eye size={18} className="text-primary" /> : <EyeOff size={18} className="text-secondary" />}
            <span className={cn("text-sm font-bold", mode === "home" ? "text-secondary shadow-secondary" : "text-white/60")}>
              {mode === "real" ? "Real Mode" : "Home Mode"}
            </span>
          </div>
          <Switch 
            checked={mode === "home"}
            onCheckedChange={(checked: boolean) => setMode(checked ? "home" : "real")}
          />
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          label="Total Income" 
          value={`₹${activeData.totalReceived.toLocaleString()}`} 
          icon={<Wallet size={20} />} 
          glow
          glowColor={mode === "home" ? "violet" : "cyan"}
        />
        <StatCard 
          label="Spent" 
          value={`₹${activeData.totalSpent.toLocaleString()}`} 
          icon={<TrendingDown size={20} />} 
        />
        <StatCard 
          label="Balance" 
          value={`₹${activeData.remaining.toLocaleString()}`} 
          icon={<CreditCard size={20} />}
          className={balanceColor}
          glow
          glowColor={mode === "home" ? "violet" : "violet"}
        />
        <StatCard 
          label="Savings" 
          value={`${activeData.savingsRate.toFixed(1)}%`} 
          icon={<TrendingUp size={20} />} 
        />
      </div>

      {/* Suggested Daily Limit Banner */}
      {activeData.suggestedDailyLimit > 0 && (
        <div className="glass-card p-4 flex items-center justify-between border-l-4 border-l-primary glow-cyan bg-primary/5">
          <div className="flex items-center gap-3">
            <span className="text-lg">💰</span>
            <p className="text-sm md:text-base font-bold">
              Spend max <span className="text-primary text-xl">₹{activeData.suggestedDailyLimit.toFixed(0)}</span> today to stay on budget
            </p>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-8">
        <GlassCard>
          <h3 className="font-bold mb-6 flex items-center gap-2">
            <PieChartIcon size={18} className="text-primary" />
            Spending by Category
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeData.spendByCategory}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                >
                  {activeData.spendByCategory.map((_, index: number) => (
                    <Cell key={`cell-${index}`} fill={["#00D4FF", "#7C3AED", "#FF6B6B", "#4ECDC4", "#FFE66D"][index % 5]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: "#050810", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                  itemStyle={{ color: "#fff" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-bold mb-6 flex items-center gap-2">
            <PieChartIcon size={18} className="text-secondary" />
            Quick Insights
          </h3>
          <div className="space-y-4">
            {data?.insights.map((insight, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-white/5 border border-white/10 text-sm">
                <span>⚡</span>
                {insight}
              </div>
            ))}
            {data?.insights.length === 0 && (
              <p className="text-white/20 text-sm text-center py-10">No specific insights for this month yet.</p>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Recent Expenses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-xl">Recent Expenses</h3>
          <Link href="/history" className="text-primary text-sm flex items-center gap-1 hover:underline">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <GlassCard className="p-0">
          {recentExpenses.length > 0 ? (
            recentExpenses.map((expense: Record) => (
              <ExpenseRow 
                key={expense.id} 
                {...expense}
                amount={mode === "real" ? expense.amount : expense.reportedAmount}
              />
            ))
          ) : (
            <div className="p-8 text-center text-white/20">No expenses recorded yet.</div>
          )}
        </GlassCard>
      </div>

      {/* Floating Action Button */}
      <Link 
        href="/add" 
        className="fixed bottom-20 right-6 md:bottom-8 md:right-8 w-14 h-14 rounded-full bg-primary glow-cyan flex items-center justify-center text-black shadow-2xl transition-transform hover:scale-110 active:scale-95 z-40"
      >
        <Plus size={28} />
      </Link>
    </div>
  );
}
