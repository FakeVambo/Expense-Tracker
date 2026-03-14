"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { GlassCard } from "@/components/GlassCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Plus, Minus, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function AddRecord() {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [shops, setShops] = useState<{ id: number; name: string }[]>([]);
  
  const [formData, setFormData] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    amount: "",
    source: "", // for income
    item: "",   // for expense
    shop: "",   // for expense
    category: "", // for expense
    notes: "",
    reportedAmount: "",
    visibleToHome: true
  });

  const [isAddingShop, setIsAddingShop] = useState(false);
  const [newShopName, setNewShopName] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  useEffect(() => {
    async function fetchData() {
      const [catRes, shopRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/shops")
      ]);
      setCategories(await catRes.json());
      setShops(await shopRes.json());
    }
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount) return;

    setLoading(true);
    try {
      const endpoint = type === "expense" ? "/api/expenses" : "/api/income";
      const payload = type === "expense" 
        ? { 
            ...formData, 
            item: formData.item || formData.category || "Expense",
            shop: showShop ? formData.shop : "N/A",
            amount: parseFloat(formData.amount),
            reportedAmount: formData.visibleToHome ? parseFloat(formData.reportedAmount || formData.amount) : 0,
            month: formData.date.slice(0, 7)
          }
        : {
            source: formData.source,
            amount: parseFloat(formData.amount),
            reportedAmount: formData.visibleToHome ? parseFloat(formData.amount) : 0,
            date: formData.date,
            month: formData.date.slice(0, 7),
            notes: formData.notes
          };

      const res = await fetch(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(`${type === "expense" ? "Expense" : "Income"} recorded!`);
        setFormData({ ...formData, amount: "", source: "", item: "", shop: "", category: "", notes: "" });
      } else {
        toast.error("Failed to save record");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleAddShop = async () => {
    if (!newShopName) return;
    try {
      const res = await fetch("/api/shops", {
        method: "POST",
        body: JSON.stringify({ name: newShopName }),
      });
      if (res.ok) {
        const newShop = await res.json();
        setShops([...shops, newShop]);
        setFormData({ ...formData, shop: newShop.name });
        setIsAddingShop(false);
        setNewShopName("");
        toast.success("Shop added!");
      }
    } catch {
      toast.error("Failed to add shop");
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName) return;
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCategoryName }),
      });
      if (res.ok) {
        const newCat = await res.json();
        setCategories([...categories, newCat]);
        setFormData({ ...formData, category: newCat.name });
        setIsAddingCategory(false);
        setNewCategoryName("");
        toast.success("Category added!");
      }
    } catch {
      toast.error("Failed to add category");
    }
  };
  const showShop = type === "expense" && formData.category && !["Transport", "Bills", "Rent", "Subscriptions", "Insurance", "Taxes"].includes(formData.category);

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-20">
      <Link href="/" className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors">
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      <header>
        <h1 className="text-3xl font-bold font-heading">Add Record</h1>
        <p className="text-white/40">Keep your finances updated and crystal clear</p>
      </header>

      {/* Type Toggle */}
      <div className="grid grid-cols-2 gap-4 p-1 bg-white/5 rounded-2xl border border-white/10">
        <button
          onClick={() => setType("expense")}
          className={cn(
            "flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all duration-300",
            type === "expense" ? "bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]" : "text-white/40 hover:text-white/60"
          )}
        >
          <Minus size={18} />
          Expense
        </button>
        <button
          onClick={() => setType("income")}
          className={cn(
            "flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all duration-300",
            type === "income" ? "bg-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)]" : "text-white/40 hover:text-white/60"
          )}
        >
          <Plus size={18} />
          Income
        </button>
      </div>

      <GlassCard className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input 
                type="date" 
                value={formData.date} 
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, date: e.target.value })}
                className="bg-white/5 border-white/10 focus:border-primary/50"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input 
                type="number" 
                step="0.01"
                placeholder="₹0.00"
                value={formData.amount} 
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, amount: e.target.value })}
                className="bg-white/5 border-white/10 text-xl font-bold text-primary focus:border-primary/50"
                required
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {type === "expense" ? (
              <motion.div
                key="expense-fields"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label>What did you buy? (Optional)</Label>
                  <Input 
                    placeholder="e.g. Milk, Keyboard, Dinner" 
                    value={formData.item}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, item: e.target.value })}
                    className="bg-white/5 border-white/10 focus:border-primary/50"
                  />
                </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Category</Label>
                      {!isAddingCategory ? (
                        <Select 
                          onValueChange={(v: string) => v === "NEW" ? setIsAddingCategory(true) : setFormData({ ...formData, category: v })} 
                          required
                          value={formData.category}
                        >
                          <SelectTrigger className="bg-white/5 border-white/10">
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#050810] border-white/10">
                            {categories.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                            <SelectItem value="NEW" className="text-secondary font-bold">+ Add New Category</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="flex gap-2">
                          <Input 
                            placeholder="New category" 
                            autoFocus
                            value={newCategoryName}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCategoryName(e.target.value)}
                            className="bg-white/5 border-white/10"
                          />
                          <Button type="button" onClick={handleAddCategory} size="sm">Add</Button>
                          <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddingCategory(false)}>×</Button>
                        </div>
                      )}
                    </div>

                    <AnimatePresence>
                      {showShop && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="space-y-2"
                        >
                          <Label>Shop</Label>
                          {!isAddingShop ? (
                            <Select 
                              onValueChange={(v: string) => v === "NEW" ? setIsAddingShop(true) : setFormData({ ...formData, shop: v })} 
                              required
                              value={formData.shop}
                            >
                              <SelectTrigger className="bg-white/5 border-white/10">
                                <SelectValue placeholder="Select Shop" />
                              </SelectTrigger>
                              <SelectContent className="bg-[#050810] border-white/10">
                                {shops.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
                                <SelectItem value="NEW" className="text-primary font-bold">+ Add New Shop</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="flex gap-2">
                              <Input 
                                placeholder="New shop name" 
                                autoFocus
                                value={newShopName}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewShopName(e.target.value)}
                                className="bg-white/5 border-white/10"
                              />
                              <Button type="button" onClick={handleAddShop} size="sm">Add</Button>
                              <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddingShop(false)}>×</Button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
              </motion.div>
            ) : (
              <motion.div
                key="income-fields"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label>Source of Income</Label>
                  <Input 
                    placeholder="e.g. Salary, Freelance, Gift" 
                    value={formData.source}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, source: e.target.value })}
                    className="bg-white/5 border-white/10 focus:border-green-500/50"
                    required
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {formData.visibleToHome ? <Eye className="text-secondary" size={18} /> : <EyeOff className="text-white/40" size={18} />}
                <div>
                  <Label className="text-sm font-bold">Report to Home</Label>
                  <p className="text-xs text-white/40">Should this show in your parent-facing balance?</p>
                </div>
              </div>
              <Switch 
                checked={formData.visibleToHome}
                onCheckedChange={(checked) => setFormData({ ...formData, visibleToHome: checked })}
              />
            </div>

            <AnimatePresence>
              {formData.visibleToHome && type === "expense" && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="pt-4 border-t border-white/10 space-y-2 overflow-hidden"
                >
                  <Label className="text-xs text-white/40 uppercase tracking-wider">Reported Amount (Parent Mode)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">₹</span>
                    <Input 
                      type="number"
                      placeholder={formData.amount || "0.00"}
                      value={formData.reportedAmount}
                      onChange={(e) => setFormData({ ...formData, reportedAmount: e.target.value })}
                      className="bg-white/10 border-white/20 pl-7 text-secondary font-bold"
                    />
                  </div>
                  <p className="text-[10px] text-white/40">Keep this empty to report the actual amount.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-2">
            <Label>Notes (Optional)</Label>
            <Input 
              placeholder="Any extra details..." 
              value={formData.notes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, notes: e.target.value })}
              className="bg-white/5 border-white/10 focus:border-primary/50"
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className={cn(
              "w-full h-14 text-lg font-bold transition-all duration-500",
              type === "expense" ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600",
              loading && "opacity-50 cursor-not-allowed"
            )}
          >
            {loading ? "Recording..." : `Record ${type === "expense" ? "Expense" : "Income"}`}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
