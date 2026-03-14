import { cn } from "@/lib/utils";
import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
  glowColor?: "cyan" | "violet";
}

export function GlassCard({ children, className, glow, glowColor = "cyan", ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-card p-6",
        glow && (glowColor === "cyan" ? "glow-cyan" : "glow-violet"),
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
