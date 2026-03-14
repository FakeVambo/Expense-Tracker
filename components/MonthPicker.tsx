import { format, parseISO, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface MonthPickerProps {
  currentMonth: string; // YYYY-MM
  onChange: (month: string) => void;
}

export function MonthPicker({ currentMonth, onChange }: MonthPickerProps) {
  const date = parseISO(`${currentMonth}-01`);

  const prev = () => onChange(format(subMonths(date, 1), "yyyy-MM"));
  const next = () => onChange(format(addMonths(date, 1), "yyyy-MM"));

  return (
    <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-lg px-3 py-2">
      <button onClick={prev} className="hover:text-primary transition-colors">
        <ChevronLeft size={20} />
      </button>
      <span className="font-bold min-w-[120px] text-center">
        {format(date, "MMMM yyyy")}
      </span>
      <button onClick={next} className="hover:text-primary transition-colors">
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
