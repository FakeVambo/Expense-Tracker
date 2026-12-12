"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  TrendingUp,
  History,
  PlusCircle,
  LayoutDashboard,
  Users,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Add", href: "/add", icon: PlusCircle },
  { label: "History", href: "/history", icon: History },
  { label: "Debts", href: "/debts", icon: Users },
  { label: "Insights", href: "/insights", icon: TrendingUp },
];

interface NavigationProps {
  user: {
    id: number;
    name: string;
    email: string;
  };
}

export function Navigation({ user }: NavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/10 bg-[#050810]/50 backdrop-blur-xl md:flex md:flex-col md:justify-between z-50">
        <div className="p-8">
          <div className="flex items-center gap-2 mb-10">
            <div className="w-8 h-8 rounded-lg bg-primary glow-cyan flex items-center justify-center text-black font-bold">₹</div>
            <h1 className="text-xl font-bold font-heading">Expenza</h1>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  pathname === item.href
                    ? "bg-primary text-black font-bold glow-cyan"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon size={20} />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-6 border-t border-white/10 space-y-3">
          <div className="px-2">
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
            <p className="text-xs text-white/40 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 border-t border-white/10 bg-[#050810]/80 backdrop-blur-2xl md:hidden flex justify-around items-center px-2 z-50">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              pathname === item.href ? "text-primary" : "text-white/40"
            )}
          >
            <item.icon size={20} />
            <span className="text-[10px] font-bold uppercase">{item.label}</span>
          </Link>
        ))}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Sign Out"
          className="flex flex-col items-center gap-1 text-white/40 hover:text-red-400 transition-all disabled:opacity-50"
        >
          <LogOut size={20} />
          <span className="text-[10px] font-bold uppercase">Logout</span>
        </button>
      </nav>
    </>
  );
}
