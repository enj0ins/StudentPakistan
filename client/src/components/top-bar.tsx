import { Bell, Search, Menu, Globe } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/language-context";
import { useLocation } from "wouter";
import type { Notification } from "@shared/schema";

interface TopBarProps {
  title?: string;
  showBack?: boolean;
  onMenuClick?: () => void;
}

export function TopBar({ title, showBack, onMenuClick }: TopBarProps) {
  const { language, setLanguage } = useLanguage();
  const [, setLocation] = useLocation();

  // Fetch notifications to show badge count
  const { data: notifications } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000, // Refetch every 30 seconds for near real-time updates
  });

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  return (
    <header className="sticky top-0 left-0 right-0 bg-card border-b border-border z-30">
      <div className="flex items-center justify-between h-14 px-4">
        <div className="flex items-center gap-2">
          {showBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.history.back()}
              data-testid="button-back"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          {title && (
            <h1 className="text-lg font-semibold text-foreground">{title}</h1>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/search")}
            data-testid="button-search"
          >
            <Search className="h-5 w-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setLocation("/notifications")}
            data-testid="button-notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </Badge>
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLanguage(language === "en" ? "ur" : "en")}
            data-testid="button-language-toggle"
          >
            <Globe className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
