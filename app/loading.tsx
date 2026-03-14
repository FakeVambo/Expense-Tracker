function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-[28px] bg-white/[0.06] ${className}`} />;
}

export default function Loading() {
  return (
    <div className="space-y-6 pb-8">
      <div className="glass-panel surface-border shadow-premium rounded-[34px] px-6 py-8 sm:px-8 sm:py-10">
        <SkeletonBlock className="h-3 w-20" />
        <SkeletonBlock className="mt-4 h-10 w-52 max-w-full" />
        <SkeletonBlock className="mt-3 h-4 w-36 max-w-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
      </div>

      <SkeletonBlock className="h-72" />
    </div>
  );
}
