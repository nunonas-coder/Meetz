import { Link, useLocation } from "wouter";
import { Home, Utensils, Calendar, Heart, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/restaurants", icon: Utensils, label: "Dining" },
    { href: "/events", icon: Calendar, label: "Events" },
    { href: "/saved", icon: Heart, label: "Saved" },
    { href: "/chat", icon: MessageSquare, label: "Chat" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-gray-200/50 pb-safe-area">
      <div className="flex justify-around items-center px-2 py-3 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex flex-col items-center gap-1 transition-all duration-300 cursor-pointer p-2 rounded-xl",
                  isActive
                    ? "text-primary scale-105 bg-primary/5"
                    : "text-muted-foreground hover:text-primary/70"
                )}
              >
                <item.icon
                  className={cn(
                    "w-6 h-6 transition-transform duration-300",
                    isActive && "fill-current"
                  )}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className="text-[10px] font-medium">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function TopBar({ title, action }: { title?: string; action?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-40 w-full glass border-b border-gray-200/50">
      <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto h-16">
        <h1 className="text-xl font-bold font-display tracking-tight text-foreground/90">
          {title || "NAVI"}
        </h1>
        {action}
      </div>
    </header>
  );
}
