import { GlassCard } from "./GlassCard";
import { Lightbulb } from "lucide-react";

export function InsightCard({ text }: { text: string }) {
  return (
    <GlassCard className="flex items-start gap-3 border-l-2 border-l-primary py-4">
      <div className="p-2 bg-primary/10 rounded-lg text-primary">
        <Lightbulb size={18} />
      </div>
      <p className="text-sm leading-relaxed text-white/80">{text}</p>
    </GlassCard>
  );
}
