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
  onClick?: () => void;
}

export function ExpenseRow({ id, date, shop, item, category, amount, type = "expense", onDelete, onClick }: ExpenseRowProps) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center justify-between p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors relative cursor-pointer",
        onClick && "active:scale-[0.98] transition-all"
      )}
    >
      <div className="flex flex-col gap-1.5 flex-1">
        <div className="flex items-center gap-3">
          <span className="font-bold text-base tracking-tight text-white/90">
            {shop && shop !== "Unknown" ? shop : (item || category)}
          </span>
          {shop && shop !== "Unknown" && item && (
            <span className="text-[11px] text-white/40 font-medium truncate max-w-[150px]">{item}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <CategoryChip name={category} />
          <span className="text-[10px] text-white/20 uppercase tracking-widest font-bold">{format(parseISO(date), "dd MMM")}</span>
        </div>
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
