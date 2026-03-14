"use client";

import { useMemo } from "react";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  parseISO 
} from "date-fns";
import { cn } from "@/lib/utils";
import { CategoryChip } from "./CategoryChip";
import { GlassCard } from "./GlassCard";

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

interface CalendarViewProps {
  records: Record[];
  currentMonth: string; // "yyyy-MM"
  mode: "real" | "home";
  onDayClick?: (records: Record[]) => void;
}

export function CalendarView({ records, currentMonth, mode, onDayClick }: CalendarViewProps) {
  const monthDate = useMemo(() => parseISO(`${currentMonth}-01`), [currentMonth]);
  
  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(monthDate));
    const end = endOfWeek(endOfMonth(monthDate));
    return eachDayOfInterval({ start, end });
  }, [monthDate]);

  const dailyData = useMemo(() => {
    const data: { [key: string]: { total: number; categories: Set<string>; records: Record[] } } = {};
    let max = 0;
    
    records.forEach(record => {
      const dateKey = record.date;
      if (!data[dateKey]) {
        data[dateKey] = { total: 0, categories: new Set(), records: [] };
      }
      if (record.type === "expense") {
        data[dateKey].total += mode === "real" ? record.amount : record.reportedAmount;
        data[dateKey].categories.add(record.category);
      }
      data[dateKey].records.push(record);
      if (data[dateKey].total > max) max = data[dateKey].total;
    });
    
    return { data, max };
  }, [records, mode]);

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-[10px] font-bold text-white/30 uppercase tracking-tighter py-2">
            {day}
          </div>
        ))}
        
        {days.map((day, idx) => {
          const dateKey = format(day, "yyyy-MM-dd");
          const dayData = dailyData.data[dateKey];
          const isCurrentMonth = isSameMonth(day, monthDate);
          const isToday = isSameDay(day, new Date());
          
          let intensityClass = "";
          if (dayData && dayData.total > 0 && dailyData.max > 0) {
            const ratio = dayData.total / dailyData.max;
            if (ratio > 0.75) intensityClass = "bg-red-500/50 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]";
            else if (ratio > 0.5) intensityClass = "bg-red-500/30 border-red-500/20";
            else if (ratio > 0.25) intensityClass = "bg-red-500/15 border-red-500/10";
            else intensityClass = "bg-red-500/5 border-white/5";
          }

          return (
            <div 
              key={idx} 
              onClick={() => {
                if (dayData && dayData.records.length > 0 && onDayClick) {
                  onDayClick(dayData.records);
                }
              }}
              className={cn(
                "min-h-[100px] p-2 rounded-xl border transition-all duration-300 flex flex-col gap-1",
                isCurrentMonth ? (intensityClass || "bg-white/5 border-white/10") : "bg-transparent border-transparent opacity-20",
                isToday && "border-primary/50 bg-primary/5 ring-1 ring-primary/20",
                dayData && dayData.records.length > 0 && "hover:scale-[1.02] hover:z-10 cursor-pointer active:scale-95"
              )}
            >
              <div className="flex justify-between items-start">
                <span className={cn(
                  "text-xs font-bold",
                  isToday ? "text-primary" : "text-white/40"
                )}>
                  {format(day, "d")}
                </span>
                {dayData && dayData.total > 0 && (
                  <span className={cn(
                    "text-[10px] font-bold",
                    dayData.total / dailyData.max > 0.5 ? "text-white" : "text-red-400"
                  )}>
                    ₹{dayData.total.toFixed(0)}
                  </span>
                )}
              </div>
              
              <div className="flex flex-wrap gap-1 mt-auto">
                {dayData && Array.from(dayData.categories).slice(0, 3).map(cat => (
                  <div 
                    key={cat} 
                    className="w-1.5 h-1.5 rounded-full" 
                    style={{ backgroundColor: getCategoryColor(cat) }}
                  />
                ))}
                {dayData && dayData.categories.size > 3 && (
                  <span className="text-[8px] text-white/20">+{dayData.categories.size - 3}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Legend */}
      <GlassCard className="p-4 flex flex-wrap gap-6 items-center justify-center border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(0,212,255,0.5)]" />
          <span className="text-[10px] text-white/60 uppercase font-bold">Today</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-white/40 uppercase font-bold">Cold</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded bg-red-500/5 border border-white/5" />
            <div className="w-3 h-3 rounded bg-red-500/15 border border-red-500/10" />
            <div className="w-3 h-3 rounded bg-red-500/30 border border-red-500/20" />
            <div className="w-3 h-3 rounded bg-red-500/50 border border-red-500/30" />
          </div>
          <span className="text-[10px] text-white/40 uppercase font-bold">Hot</span>
        </div>
      </GlassCard>
    </div>
  );
}

// Helper duplication (or we could export it from CategoryChip)
const categoryColors: { [key: string]: string } = {
  "Food & Drink": "#FF6B6B",
  Stationery: "#4ECDC4",
  Transport: "#FFE66D",
  Personal: "#A78BFA",
  Other: "#6B7280",
};
const presetPalette = ["#F43F5E", "#F59E0B", "#10B981", "#3B82F6", "#8B5CF6"];
function getCategoryColor(name: string) {
  if (categoryColors[name]) return categoryColors[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return presetPalette[Math.abs(hash) % presetPalette.length];
}
