import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { CategoryChip } from "./CategoryChip";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { GlassCard } from "./GlassCard";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { toast } from "sonner";
import { Edit2, Save, X as CloseIcon } from "lucide-react";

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

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: Record | null;
  mode: "real" | "home";
  onRefresh?: () => void;
}

export function DetailModal({ isOpen, onClose, record, mode, onRefresh }: DetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [shops, setShops] = useState<{ id: number; name: string }[]>([]);
  
  const [editData, setEditData] = useState({
    amount: "",
    category: "",
    shop: "",
    item: "",
    notes: "",
    reportedAmount: ""
  });

  useEffect(() => {
    if (record) {
      setEditData({
        amount: record.amount.toString(),
        category: record.category,
        shop: record.shop,
        item: record.item,
        notes: record.notes || "",
        reportedAmount: record.reportedAmount.toString()
      });
      setIsEditing(false);
    }
  }, [record]);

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

  if (!record) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      const endpoint = record.type === "expense" ? `/api/expenses/${record.id}` : `/api/income/${record.id}`;
      const payload = {
        ...editData,
        amount: parseFloat(editData.amount),
        reportedAmount: parseFloat(editData.reportedAmount || editData.amount),
        month: record.date.slice(0, 7)
      };

      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        toast.success("Record updated!");
        setIsEditing(false);
        if (onRefresh) onRefresh();
        onClose();
      } else {
        toast.error("Failed to update record");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md overflow-hidden">
        <DialogHeader>
          <div className="flex justify-between items-start mb-2">
            {!isEditing ? (
              <CategoryChip name={record.category} />
            ) : (
              <span className="text-[10px] text-primary uppercase font-bold tracking-widest px-2 py-1 bg-primary/10 rounded-md border border-primary/20">Edit Mode</span>
            )}
            <span className="text-[10px] text-white/40 uppercase tracking-widest">
              {format(parseISO(record.date), "EEEE, dd MMMM yyyy")}
            </span>
          </div>
          
          {!isEditing ? (
            <>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                {record.type === "expense" ? "-" : "+"}
                ₹{(mode === "real" ? record.amount : record.reportedAmount).toFixed(0)}
              </DialogTitle>
              <DialogDescription className="text-white/60 text-lg">
                {record.item || record.category}
              </DialogDescription>
            </>
          ) : (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs uppercase text-white/40">Amount (₹)</Label>
                  <Input 
                    type="number" 
                    value={editData.amount} 
                    onChange={(e) => setEditData({...editData, amount: e.target.value})}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase text-white/40">Reported (₹)</Label>
                  <Input 
                    type="number" 
                    value={editData.reportedAmount} 
                    onChange={(e) => setEditData({...editData, reportedAmount: e.target.value})}
                    className="bg-white/5 border-white/10 text-secondary"
                  />
                </div>
              </div>
            </div>
          )}
        </DialogHeader>

        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          {!isEditing ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">Shop / Source</span>
                  <p className="font-medium">{record.shop}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">Type</span>
                  <p className={cn(
                    "font-medium capitalize",
                    record.type === "expense" ? "text-primary" : "text-emerald-400"
                  )}>
                    {record.type}
                  </p>
                </div>
              </div>

              {record.notes && (
                <div className="space-y-1">
                  <span className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">Notes</span>
                  <GlassCard className="p-3 bg-white/5 border-white/5 italic text-sm">
                    "{record.notes}"
                  </GlassCard>
                </div>
              )}

              <div className="pt-4 border-t border-white/5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Real Amount:</span>
                  <span className="font-mono">₹{record.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Reported Amount:</span>
                  <span className="font-mono">₹{record.reportedAmount.toFixed(2)}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs uppercase text-white/40">Category</Label>
                <Select 
                  value={editData.category}
                  onValueChange={(v) => setEditData({...editData, category: v})}
                >
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10">
                    {categories.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {record.type === "expense" && editData.category === "Food & Drinks" && (
                <div className="space-y-2">
                  <Label className="text-xs uppercase text-white/40">Shop</Label>
                  <Select 
                    value={editData.shop}
                    onValueChange={(v) => setEditData({...editData, shop: v})}
                  >
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10">
                      {shops.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-xs uppercase text-white/40">Item / What did you buy?</Label>
                <Input 
                  value={editData.item}
                  onChange={(e) => setEditData({...editData, item: e.target.value})}
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs uppercase text-white/40">Notes</Label>
                <Input 
                  value={editData.notes}
                  onChange={(e) => setEditData({...editData, notes: e.target.value})}
                  className="bg-white/5 border-white/10"
                  placeholder="Extra details..."
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          {!isEditing ? (
            <Button 
              variant="outline" 
              className="w-full bg-white/5 border-white/10 hover:bg-white/10 flex items-center justify-center gap-2"
              onClick={() => setIsEditing(true)}
            >
              <Edit2 size={16} />
              Edit Details
            </Button>
          ) : (
            <div className="flex gap-2 w-full">
              <Button 
                variant="ghost" 
                className="flex-1 border border-white/5"
                onClick={() => setIsEditing(false)}
                disabled={loading}
              >
                <CloseIcon size={16} className="mr-2" />
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-primary text-black font-bold hover:bg-primary/80"
                onClick={handleSave}
                disabled={loading}
              >
                <Save size={16} className="mr-2" />
                {loading ? "Saving..." : "Save"}
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
