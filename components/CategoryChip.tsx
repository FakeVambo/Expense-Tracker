const categoryColors: Record<string, string> = {
  "Food & Drink": "#FF6B6B",
  Stationery: "#4ECDC4",
  Transport: "#FFE66D",
  Personal: "#A78BFA",
  Other: "#6B7280",
};

const presetPalette = ["#F43F5E", "#F59E0B", "#10B981", "#3B82F6", "#8B5CF6"];

export function CategoryChip({ name }: { name: string }) {
  const getCategoryColor = (name: string) => {
    if (categoryColors[name]) return categoryColors[name];
    // Simple hash for consistent color
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return presetPalette[Math.abs(hash) % presetPalette.length];
  };

  const color = getCategoryColor(name);

  return (
    <span
      className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider"
      style={{
        backgroundColor: `${color}22`,
        color: color,
        border: `1px solid ${color}44`,
      }}
    >
      {name}
    </span>
  );
}
