import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/top-bar";
import { BottomNav } from "@/components/bottom-nav";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, Heart, MessageCircle, UserPlus, Calendar, FileText, Check } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Notification } from "@shared/schema";

export default function Notifications() {
  const { t } = useLanguage();

  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000, // Refetch every 30 seconds for "real-time" updates
  });

  const handleMarkRead = async (id: string) => {
    try {
      await apiRequest("PATCH", `/api/notifications/${id}/read`);
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiRequest("PATCH", "/api/notifications/mark-all-read");
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title={t("notifications")} />

      <div className="max-w-2xl mx-auto p-4 space-y-4">
        {/* Header with Mark All Read */}
        {unreadCount > 0 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllRead}
              data-testid="button-mark-all-read"
            >
              <Check className="h-4 w-4 mr-1" />
              Mark all as read
            </Button>
          </div>
        )}

        {/* Notifications List */}
        {isLoading ? (
          <div className="space-y-2">
            <NotificationSkeleton />
            <NotificationSkeleton />
            <NotificationSkeleton />
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-2">
            {notifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onMarkRead={handleMarkRead}
              />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Bell className="h-16 w-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Notifications</h3>
            <p className="text-muted-foreground">
              You're all caught up! Check back later for updates.
            </p>
          </Card>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function NotificationCard({
  notification,
  onMarkRead,
}: {
  notification: Notification;
  onMarkRead: (id: string) => void;
}) {
  const getIcon = () => {
    switch (notification.type) {
      case "like":
        return <Heart className="h-5 w-5 text-destructive" />;
      case "comment":
        return <MessageCircle className="h-5 w-5 text-primary" />;
      case "mention":
        return <UserPlus className="h-5 w-5 text-accent-foreground" />;
      case "announcement":
        return <Bell className="h-5 w-5 text-primary" />;
      case "timetable":
        return <Calendar className="h-5 w-5 text-accent-foreground" />;
      case "note":
        return <FileText className="h-5 w-5 text-primary" />;
      default:
        return <Bell className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <Card
      className={`p-4 hover-elevate active-elevate-2 transition-all cursor-pointer ${
        !notification.read ? "border-l-4 border-l-primary bg-primary/5" : ""
      }`}
      onClick={() => !notification.read && onMarkRead(notification.id)}
      data-testid={`notification-${notification.id}`}
    >
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="font-semibold text-sm text-foreground">{notification.title}</p>
            {!notification.read && (
              <Badge variant="default" className="flex-shrink-0 h-2 w-2 p-0 rounded-full" />
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-2">{notification.content}</p>
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>
    </Card>
  );
}

function NotificationSkeleton() {
  return (
    <Card className="p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-full" />
          <div className="h-3 bg-muted rounded w-1/4" />
        </div>
      </div>
    </Card>
  );
}
