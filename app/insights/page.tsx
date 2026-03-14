"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { GlassCard } from "@/components/GlassCard";
import { MonthPicker } from "@/components/MonthPicker";
import { InsightCard } from "@/components/InsightCard";
import { 
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { ShoppingBag, Tag } from "lucide-react";

interface InsightsData {
  totalReceived: number;
  totalIncome: number;
  totalSpent: number;
  remaining: number;
  savingsRate: number;
  insights: string[];
  spendByShop: { shop: string; total: number }[];
  spendByCategory: { category: string; total: number }[];
  suggestedDailyLimit: number;
}

export default function Insights() {
  const [month, setMonth] = useState(format(new Date(), "yyyy-MM"));
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/insights?month=${month}`);
        setData(await res.json());
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [month]);

  if (loading) return <div className="text-center py-20 text-white/20">Loading insights...</div>;
  if (!data) return null;

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Smart Insights</h1>
          <p className="text-white/40">AI-driven analysis of your spending patterns</p>
        </div>
        <MonthPicker currentMonth={month} onChange={setMonth} />
      </header>

      {/* Insight Chips */}
      <div className="grid md:grid-cols-2 gap-4">
        {data.insights && data.insights.length > 0 ? (
          data.insights.map((insight: string, i: number) => (
            <InsightCard key={i} text={insight} />
          ))
        ) : (
          <div className="md:col-span-2 p-8 text-center glass-card border-dashed border-white/10 text-white/20">
            No specific insights for this month yet.
          </div>
        )}
      </div>

      {/* Spending by Shop Chart */}
      <GlassCard>
        <div className="flex items-center gap-2 mb-8">
          <ShoppingBag className="text-primary" size={20} />
          <h3 className="font-bold text-xl">Top Spending Locations</h3>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.spendByShop || []} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="shop" type="category" axisLine={false} tickLine={false} tick={{ fill: 'white', fontSize: 12 }} width={100} />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ background: "#050810", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
              />
              <Bar dataKey="total" fill="#00D4FF" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Spending by Category Chart */}
      <GlassCard>
        <div className="flex items-center gap-2 mb-8">
          <Tag className="text-secondary" size={20} />
          <h3 className="font-bold text-xl">Category Distribution</h3>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {data.spendByCategory && data.spendByCategory.length > 0 ? (
              <AreaChart data={data.spendByCategory}>
                <defs>
                  <linearGradient id="colorCat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="category" axisLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ background: "#050810", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                />
                <Area type="monotone" dataKey="total" stroke="#00D4FF" fillOpacity={1} fill="url(#colorCat)" />
              </AreaChart>
            ) : (
              <div className="flex items-center justify-center h-full text-white/20 text-xs">No category data</div>
            )}
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
