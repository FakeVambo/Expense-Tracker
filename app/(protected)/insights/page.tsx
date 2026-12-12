"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { GlassCard } from "@/components/GlassCard";
import { MonthPicker } from "@/components/MonthPicker";
import { InsightCard } from "@/components/InsightCard";
// Recharts components removed as they were unused
import { ShoppingBag, Tag } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";

interface InsightMode {
  totalReceived: number;
  totalSpent: number;
  remaining: number;
  savingsRate: number;
  suggestedDailyLimit: number;
  todaySpent: number;
  spendByCategory: { category: string; total: number }[];
  spendByShop: { shop: string; total: number }[];
}

interface InsightsData {
  real: InsightMode;
  home: InsightMode;
  insights: string[];
}

import { Record, ExpenseApiResponse, IncomeApiResponse } from "@/lib/types";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DetailModal } from "@/components/DetailModal";
import { ExpenseRow } from "@/components/ExpenseRow";
import { useCallback } from "react";

export default function Insights() {
  const [month, setMonth] = useState(format(new Date(), "yyyy-MM"));
  const [mode, setMode] = useState<"real" | "home">("real");
  const [data, setData] = useState<InsightsData | null>(null);
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);
  const [filteredList, setFilteredList] = useState<{ title: string; items: Record[] } | null>(null);

  const fetchInsightsData = useCallback(async () => {
    setLoading(true);
    try {
      const [insightsRes, expRes, incRes] = await Promise.all([
        fetch(`/api/insights?month=${month}`),
        fetch(`/api/expenses?month=${month}`),
        fetch(`/api/income?month=${month}`)
      ]);
      
      const insightsData = await insightsRes.json();
      const expData = await expRes.json();
      const incData = await incRes.json();

      setData(insightsData);
      
      const combined: Record[] = [
        ...(Array.isArray(expData) ? expData : []).map((e: ExpenseApiResponse) => ({ 
          id: e.id,
          date: e.date,
          amount: e.amount,
          shop: e.shop,
          item: e.item,
          category: e.category,
          type: "expense" as const,
          notes: e.notes,
          reportedAmount: e.reportedAmount ?? e.amount
        })),
        ...(Array.isArray(incData) ? incData : []).map((i: IncomeApiResponse) => ({ 
          id: i.id,
          date: i.date,
          amount: i.amount,
          shop: i.source, 
          category: "Income", 
          item: i.notes || "Income",
          type: "income" as const, 
          notes: i.notes,
          reportedAmount: i.reportedAmount ?? i.amount
        }))
      ];
      setRecords(combined);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    fetchInsightsData();
  }, [fetchInsightsData]);

  if (loading) return <div className="text-center py-20 text-white/20">Analyzing your habits...</div>;
  if (!data) return null;

  const activeData = data[mode];

  const handleShopClick = (shopName: string) => {
    const items = records.filter(r => r.shop === shopName && r.type === "expense");
    setFilteredList({ title: `Expenses at ${shopName}`, items });
  };

  const handleCategoryClick = (catName: string) => {
    const items = records.filter(r => r.category === catName && r.type === "expense");
    setFilteredList({ title: `${catName} Expenses`, items });
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Smart Insights</h1>
          <p className="text-white/40">AI-driven analysis of your spending patterns</p>
        </div>
        
        <div className="flex flex-col md:flex-row items-end md:items-center gap-4">
          <div className={cn(
            "flex items-center gap-3 px-4 py-2 rounded-2xl border transition-all duration-500",
            mode === "real" ? "bg-white/5 border-white/10" : "bg-secondary/10 border-secondary/30 glow-secondary"
          )}>
            <div className="flex items-center gap-2">
              {mode === "real" ? <Eye size={18} className="text-primary" /> : <EyeOff size={18} className="text-secondary" />}
              <span className={cn("text-sm font-bold", mode === "home" ? "text-secondary shadow-secondary" : "text-white/60")}>
                {mode === "real" ? "Real" : "Home"}
              </span>
            </div>
            <Switch 
              checked={mode === "home"}
              onCheckedChange={(checked: boolean) => setMode(checked ? "home" : "real")}
            />
          </div>
          <MonthPicker currentMonth={month} onChange={setMonth} />
        </div>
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

      <div className="grid md:grid-cols-2 gap-8">
        {/* Top Spending Locations */}
        <GlassCard>
          <div className="flex items-center gap-2 mb-6">
            <ShoppingBag className="text-primary" size={20} />
            <h3 className="font-bold text-xl">Top Locations</h3>
          </div>
          <div className="space-y-4">
            {activeData.spendByShop && activeData.spendByShop.filter(s => s.shop !== "Unknown").length > 0 ? (
              activeData.spendByShop
                .filter(s => s.shop !== "Unknown")
                .slice(0, 10)
                .map((shop, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleShopClick(shop.shop)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group"
                  >
                    <span className="font-medium group-hover:text-primary transition-colors text-left">{shop.shop}</span>
                    <span className="font-bold text-primary">₹{shop.total.toFixed(0)}</span>
                  </button>
                ))
            ) : (
              <p className="text-white/20 text-sm text-center py-10">No specific locations recorded.</p>
            )}
          </div>
        </GlassCard>

        {/* Category Distribution */}
        <GlassCard>
          <div className="flex items-center gap-2 mb-6">
            <Tag className="text-secondary" size={20} />
            <h3 className="font-bold text-xl">Categories</h3>
          </div>
          <div className="space-y-4">
            {activeData.spendByCategory && activeData.spendByCategory.length > 0 ? (
              activeData.spendByCategory.map((cat, i) => (
                <button 
                  key={i} 
                  onClick={() => handleCategoryClick(cat.category)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group"
                >
                  <span className="font-medium group-hover:text-secondary transition-colors text-left">{cat.category}</span>
                  <span className="font-bold text-secondary">₹{cat.total.toFixed(0)}</span>
                </button>
              ))
            ) : (
              <p className="text-white/20 text-sm text-center py-10">No category data available.</p>
            )}
          </div>
        </GlassCard>
      </div>

      {/* List Modal for filtered items */}
      <Dialog open={!!filteredList} onOpenChange={() => setFilteredList(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{filteredList?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {filteredList?.items.map((record) => (
              <div 
                key={record.id} 
                className="cursor-pointer"
                onClick={() => {
                  setSelectedRecord(record);
                  setFilteredList(null);
                }}
              >
                <ExpenseRow 
                  {...record} 
                  amount={mode === "real" ? record.amount : record.reportedAmount}
                />
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <DetailModal 
        isOpen={!!selectedRecord} 
        onClose={() => setSelectedRecord(null)} 
        record={selectedRecord} 
        mode={mode} 
        onRefresh={fetchInsightsData}
      />
    </div>
  );
}
