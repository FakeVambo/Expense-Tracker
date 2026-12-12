"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { GlassCard } from "@/components/GlassCard";
import { DebtCard } from "@/components/DebtCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Debt {
  id: number;
  type: "borrowed" | "lent";
  person: string;
  amount: number;
  description: string;
  date: string;
  settled: number;
}

export default function Debts() {
  const [debtsList, setDebtsList] = useState<Debt[]>([]);
  
  const [formData, setFormData] = useState({
    type: "borrowed",
    person: "",
    amount: "",
    description: "",
    date: format(new Date(), "yyyy-MM-dd")
  });

  const fetchDebts = async () => {
    try {
      const res = await fetch("/api/debts");
      setDebtsList(await res.json());
    } catch {
      console.error("Failed to fetch debts");
    }
  };

  useEffect(() => {
    fetchDebts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.person || !formData.amount) return;
    try {
      const res = await fetch("/api/debts", {
        method: "POST",
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount)
        })
      });
      if (res.ok) {
        toast.success("Debt record added");
        setFormData({ ...formData, person: "", amount: "", description: "" });
        fetchDebts();
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const handleSettle = async (id: number) => {
    try {
      const res = await fetch(`/api/debts/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ settled: true })
      });
      if (res.ok) {
        toast.success("Debt marked as settled!");
        fetchDebts();
      }
    } catch {
      toast.error("Failed to update");
    }
  };

  const borrowed = debtsList.filter((d: Debt) => d.type === "borrowed");
  const lent = debtsList.filter((d: Debt) => d.type === "lent");

  const totalBorrowed = borrowed.reduce((sum: number, d: Debt) => sum + (d.settled ? 0 : d.amount), 0);
  const totalLent = lent.reduce((sum: number, d: Debt) => sum + (d.settled ? 0 : d.amount), 0);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold font-heading">Debts & Loans</h1>
        <p className="text-white/40">Manages money you owe and money owed to you</p>
      </header>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Add Section */}
        <div className="md:col-span-1">
          <GlassCard className="sticky top-8">
            <h3 className="font-bold mb-6">Record New Debt</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <div className="flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "borrowed" })}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-xs font-bold border transition-all",
                      formData.type === "borrowed" ? "bg-red-500/10 border-red-500 text-red-500" : "bg-white/5 border-white/10 text-white/40"
                    )}
                  >
                    I Borrowed
                  </button>
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "lent" })}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-xs font-bold border transition-all",
                      formData.type === "lent" ? "bg-green-500/10 border-green-500 text-green-500" : "bg-white/5 border-white/10 text-white/40"
                    )}
                  >
                    I Lent
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Person</Label>
                <Input 
                  placeholder="Who's involved?" 
                  value={formData.person}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, person: e.target.value })}
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label>Amount</Label>
                <Input 
                  type="number" 
                  placeholder="0.00" 
                  value={formData.amount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, amount: e.target.value })}
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Input 
                  placeholder="What was it for?" 
                  value={formData.description}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                  type="date" 
                  value={formData.date}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, date: e.target.value })}
                  className="bg-white/5 border-white/10"
                />
              </div>

              <Button type="submit" className="w-full bg-primary text-black font-bold mt-4">Record Debt</Button>
            </form>
          </GlassCard>
        </div>

        {/* List Section */}
        <div className="md:col-span-2 space-y-8">
          <GlassCard className="flex items-center justify-around py-4 border-primary/20 bg-primary/5">
            <div className="text-center">
              <span className="text-[10px] text-white/40 uppercase tracking-widest block mb-1">Total I Owe</span>
              <span className="text-2xl font-bold text-red-400">₹{totalBorrowed}</span>
            </div>
            <div className="w-[1px] h-10 bg-white/10" />
            <div className="text-center">
              <span className="text-[10px] text-white/40 uppercase tracking-widest block mb-1">Total Owed to Me</span>
              <span className="text-2xl font-bold text-green-400">₹{totalLent}</span>
            </div>
          </GlassCard>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <h3 className="font-bold text-red-400 px-2 flex items-center justify-between">
                Borrowed 
                <span className="text-xs bg-red-400/10 px-2 rounded-full">{borrowed.length}</span>
              </h3>
              {borrowed.map((d: Debt) => <DebtCard key={d.id} {...d} onSettle={handleSettle} />)}
              {borrowed.length === 0 && <p className="text-center py-10 text-white/20 text-xs">No borrowed records.</p>}
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-green-400 px-2 flex items-center justify-between">
                Lent
                <span className="text-xs bg-green-400/10 px-2 rounded-full">{lent.length}</span>
              </h3>
              {lent.map((d: Debt) => <DebtCard key={d.id} {...d} onSettle={handleSettle} />)}
              {lent.length === 0 && <p className="text-center py-10 text-white/20 text-xs">No lent records.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
