import { Home, BookOpen, School, User, Bell } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/language-context";
import { cn } from "@/lib/utils";

interface BottomNavProps {
  notificationCount?: number;
}

export function BottomNav({ notificationCount = 0 }: BottomNavProps) {
  const [location] = useLocation();
  const { t } = useLanguage();

  const navItems = [
    {
      icon: Home,
      label: t("home"),
      path: "/home",
      testId: "nav-home",
    },
    {
      icon: BookOpen,
      label: t("notes"),
      path: "/notes",
      testId: "nav-notes",
    },
    {
      icon: School,
      label: t("school"),
      path: "/school",
      testId: "nav-school",
    },
    {
      icon: User,
      label: t("profile"),
      path: "/profile",
      testId: "nav-profile",
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.path || location.startsWith(item.path + "/");
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all min-w-[64px]",
                "hover-elevate active-elevate-2",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
              data-testid={item.testId}
            >
              <Icon className={cn("h-5 w-5", isActive && "fill-primary")} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
