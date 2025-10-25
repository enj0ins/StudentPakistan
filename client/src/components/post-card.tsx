import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Heart, MessageCircle, Share2, MoreVertical, Pin } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { PostWithDetails } from "@shared/schema";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PostCardProps {
  post: PostWithDetails;
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post._count?.likes || 0);

  const likeMutation = useMutation({
    mutationFn: async () => {
      if (isLiked) {
        await apiRequest("DELETE", `/api/posts/${post.id}/like`);
      } else {
        await apiRequest("POST", `/api/posts/${post.id}/like`);
      }
    },
    onSuccess: () => {
      // Invalidate posts query to refetch
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });

  const handleLike = () => {
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    setLikeCount(newLikedState ? likeCount + 1 : likeCount - 1);
    likeMutation.mutate();
  };

  const authorInitials = post.author.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className={cn(
      "p-4 space-y-3 hover-elevate transition-all",
      post.isAnnouncement && "border-l-4 border-l-primary"
    )} data-testid={`post-card-${post.id}`}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3 flex-1">
          <Avatar className="h-10 w-10">
            <AvatarImage src={post.author.profilePicture || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {authorInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground truncate">
                {post.author.name}
              </p>
              {post.author.role === "admin" && (
                <Badge variant="secondary" className="text-xs">
                  Admin
                </Badge>
              )}
              {post.isPinned && <Pin className="h-3 w-3 text-primary" />}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>@{post.author.username}</span>
              <span>•</span>
              <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-post-menu">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="space-y-3">
        {post.isAnnouncement && (
          <Badge variant="default" className="mb-2">
            Announcement
          </Badge>
        )}
        <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
          {post.content}
        </p>

        {/* Hashtags */}
        {post.hashtags && post.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.hashtags.map((tag) => (
              <Button
                key={tag}
                variant="link"
                size="sm"
                className="h-auto p-0 text-primary font-medium"
                data-testid={`button-hashtag-${tag}`}
              >
                #{tag}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 pt-2 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "gap-2 hover-elevate",
            isLiked && "text-destructive"
          )}
          onClick={handleLike}
          data-testid="button-like"
        >
          <Heart className={cn("h-4 w-4", isLiked && "fill-current")} />
          <span className="text-sm font-medium">{likeCount}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="gap-2 hover-elevate"
          data-testid="button-comment"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="text-sm font-medium">{post._count?.comments || 0}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="gap-2 hover-elevate ml-auto"
          data-testid="button-share"
        >
          <Share2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
