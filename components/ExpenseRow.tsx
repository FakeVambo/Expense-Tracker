import { CategoryChip } from "./CategoryChip";
import { Trash2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

interface ExpenseRowProps {
  id: number;
  date: string;
  shop: string;
  item: string;
  category: string;
  amount: number;
  type?: "expense" | "income";
  onDelete?: (id: number) => void;
}

export function ExpenseRow({ id, date, shop, item, category, amount, type = "expense", onDelete }: ExpenseRowProps) {
  return (
    <div className="flex items-center justify-between p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors relative">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm tracking-tight">{shop}</span>
          <CategoryChip name={category} />
        </div>
        <span className="text-[10px] text-white/30 uppercase tracking-widest">{item} • {format(parseISO(date), "dd MMM")}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className={cn(
          "font-bold text-lg",
          type === "expense" ? "text-primary" : "text-emerald-400"
        )}>
          {type === "expense" ? "-" : "+"}₹{amount.toFixed(0)}
        </span>
        {onDelete && (
          <button 
            onClick={() => onDelete(id)}
            className="text-white/20 hover:text-red-400 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
