import { GlassCard } from "./GlassCard";
import { CheckCircle2, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

interface DebtCardProps {
  id: number;
  type: 'borrowed' | 'lent';
  person: string;
  amount: number;
  description?: string;
  date: string;
  settled: number;
  onSettle?: (id: number) => void;
}

export function DebtCard({ id, type, person, amount, description, date, settled, onSettle }: DebtCardProps) {
  const isLent = type === 'lent';

  return (
    <GlassCard className={cn("relative overflow-hidden", settled ? "opacity-50" : "")}>
      <div className={cn(
        "absolute top-0 right-0 w-1 h-full",
        isLent ? "bg-green-500" : "bg-red-500"
      )} />
      
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <div className={cn("p-1.5 rounded-md", isLent ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500")}>
            {isLent ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
          </div>
          <span className="font-bold">{person}</span>
        </div>
        <span className="font-bold text-lg">₹{amount}</span>
      </div>

      {description && <p className="text-sm text-white/50 mb-3">{description}</p>}
      
      <div className="flex justify-between items-center mt-4">
        <span className="text-[10px] text-white/30 uppercase tracking-wider">{format(parseISO(date), "dd MMM yyyy")}</span>
        {!settled && onSettle && (
          <button 
            onClick={() => onSettle(id)}
            className="flex items-center gap-1 text-xs font-bold text-primary hover:text-white transition-colors"
          >
            <CheckCircle2 size={14} />
            Mark Settled
          </button>
        )}
      </div>
    </GlassCard>
  );
}
