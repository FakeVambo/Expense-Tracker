import { GlassCard } from "./GlassCard";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isUp: boolean;
  };
  className?: string;
  glow?: boolean;
  glowColor?: "cyan" | "violet";
}

export function StatCard({ label, value, icon, trend, className, glow, glowColor }: StatCardProps) {
  return (
    <GlassCard className={cn("flex flex-col gap-1", className)} glow={glow} glowColor={glowColor}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-white/60">{label}</span>
        {icon && <div className="text-primary">{icon}</div>}
      </div>
      <div className="text-2xl font-bold font-heading">{value}</div>
      {trend && (
        <div className={cn("text-xs mt-1", trend.isUp ? "text-red-400" : "text-green-400")}>
          {trend.isUp ? "↑" : "↓"} {Math.abs(trend.value)}% since last month
        </div>
      )}
    </GlassCard>
  );
}
