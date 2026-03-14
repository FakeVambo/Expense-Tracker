"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  TrendingUp, 
  History, 
  PlusCircle, 
  LayoutDashboard, 
  Users, 
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Add", href: "/add", icon: PlusCircle },
  { label: "History", href: "/history", icon: History },
  { label: "Debts", href: "/debts", icon: Users },
  { label: "Insights", href: "/insights", icon: TrendingUp },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/10 bg-[#050810]/50 backdrop-blur-xl md:block z-50">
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
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 border-t border-white/10 bg-[#050810]/80 backdrop-blur-2xl md:hidden flex justify-around items-center px-4 z-50">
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
      </nav>
    </>
  );
}
