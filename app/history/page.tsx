"use client";

import { useEffect, useState, useCallback } from "react";
import { format, parseISO } from "date-fns";
import { GlassCard } from "@/components/GlassCard";
import { ExpenseRow } from "@/components/ExpenseRow";
import { MonthPicker } from "@/components/MonthPicker";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Record {
  id: number;
  date: string;
  amount: number;
  type: "expense" | "income";
  shop: string;
  category: string;
  item: string;
  notes?: string;
  reportedAmount: number;
}

export default function History() {
  const [records, setRecords] = useState<Record[]>([]);
  const [month, setMonth] = useState(format(new Date(), "yyyy-MM"));
  const [filter, setFilter] = useState("");
  const [mode, setMode] = useState<"real" | "home">("real");
  const [loading, setLoading] = useState(true);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const [expRes, incRes] = await Promise.all([
        fetch(`/api/expenses?month=${month}`),
        fetch(`/api/income?month=${month}`)
      ]);
      const expData = await expRes.json();
      const incData = await incRes.json();

      const combined: Record[] = [
        ...(Array.isArray(expData) ? expData : []).map((e: { id: number; date: string; amount: number; shop: string; item: string; category: string; reportedAmount?: number }) => ({ 
          id: e.id,
          date: e.date,
          amount: e.amount,
          shop: e.shop,
          item: e.item,
          category: e.category,
          type: "expense" as const,
          reportedAmount: e.reportedAmount ?? e.amount
        })),
        ...(Array.isArray(incData) ? incData : []).map((i: { id: number; date: string; amount: number; source: string; notes?: string; reportedAmount?: number }) => ({ 
          id: i.id,
          date: i.date,
          amount: i.amount,
          shop: i.source, 
          category: "Income", 
          item: i.notes || "Income",
          type: "income" as const, 
          reportedAmount: i.reportedAmount ?? i.amount
        }))
      ];

      setRecords(combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (_error) {
      console.error(_error);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleDelete = async (id: number, type: "expense" | "income") => {
    if (!confirm(`Delete this ${type}?`)) return;
    try {
      const endpoint = type === "expense" ? `/api/expenses/${id}` : `/api/income/${id}`;
      const res = await fetch(endpoint, { method: "DELETE" });
      if (res.ok) {
        toast.success("Deleted successfully");
        fetchRecords();
      }
    } catch {
      toast.error("Failed to delete");
    }
  };

  const filteredRecords = records.filter(e => 
    e.shop.toLowerCase().includes(filter.toLowerCase()) || 
    e.item.toLowerCase().includes(filter.toLowerCase()) ||
    e.category.toLowerCase().includes(filter.toLowerCase())
  );

  const totalSpent = filteredRecords.filter(r => r.type === "expense").reduce((sum, e) => sum + (mode === "real" ? e.amount : e.reportedAmount), 0);
  const totalIncome = filteredRecords.filter(r => r.type === "income").reduce((sum, e) => sum + (mode === "real" ? e.amount : e.reportedAmount), 0);

  // Group by date
  const grouped = filteredRecords.reduce((groups: { [key: string]: Record[] }, record) => {
    const date = record.date;
    if (!groups[date]) groups[date] = [];
    groups[date].push(record);
    return groups;
  }, {});

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">History</h1>
          <p className="text-white/40">Showing all records for this month</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={cn(
            "flex items-center gap-3 px-4 py-2 rounded-2xl border transition-all duration-300",
            mode === "real" ? "bg-white/5 border-white/10" : "bg-secondary/10 border-secondary/30 glow-secondary"
          )}>
            <span className={cn("text-xs font-bold", mode === "home" ? "text-secondary" : "text-white/60")}>
              {mode === "real" ? "Real" : "Home"}
            </span>
            <Switch 
              checked={mode === "home"}
              onCheckedChange={(checked: boolean) => setMode(checked ? "home" : "real")}
            />
          </div>
          <MonthPicker currentMonth={month} onChange={setMonth} />
        </div>
      </header>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
          <Input 
            placeholder="Search by shop, item or category..." 
            className="pl-10 bg-white/5 border-white/10"
            value={filter}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilter(e.target.value)}
          />
        </div>
        <GlassCard className="py-2 px-6 flex items-center justify-center border-emerald-500/20 bg-emerald-500/5">
          <span className="text-sm font-bold text-emerald-400">Total Income: ₹{totalIncome.toFixed(0)}</span>
        </GlassCard>
        <GlassCard className="py-2 px-6 flex items-center justify-center border-red-500/20 bg-red-500/5">
          <span className="text-sm font-bold text-red-400">Total Spent: ₹{totalSpent.toFixed(0)}</span>
        </GlassCard>
      </div>

      <div className="space-y-8">
        {loading ? (
          <div className="text-center py-20 text-white/20">Loading expenses...</div>
        ) : Object.keys(grouped).length > 0 ? (
          Object.keys(grouped).sort((a,b) => b.localeCompare(a)).map(date => (
            <div key={date} className="space-y-4">
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest pl-2">
                {format(parseISO(date), "EEEE, dd MMMM")}
              </h3>
              <GlassCard className="p-0">
                {grouped[date].map((record: Record) => (
                  <div key={record.id} className="relative group">
                    <div className={cn(
                      "absolute left-0 top-0 bottom-0 w-1 rounded-full",
                      record.type === "expense" ? "bg-red-500/50" : "bg-emerald-500/50"
                    )} />
                    <ExpenseRow 
                      {...record} 
                      amount={mode === "real" ? record.amount : record.reportedAmount}
                      onDelete={() => handleDelete(record.id, record.type)}
                    />
                  </div>
                ))}
              </GlassCard>
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/10 text-white/20">
            No expenses found for this month.
          </div>
        )}
      </div>
    </div>
  );
}
