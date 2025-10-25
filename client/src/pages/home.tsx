import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/top-bar";
import { BottomNav } from "@/components/bottom-nav";
import { PostCard } from "@/components/post-card";
import { CreatePostDialog } from "@/components/create-post-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, TrendingUp } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import type { PostWithDetails } from "@shared/schema";

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("public");
  const [createPostOpen, setCreatePostOpen] = useState(false);

  const { data: posts, isLoading } = useQuery<PostWithDetails[]>({
    queryKey: ["/api/posts", activeTab],
  });

  const { data: trending } = useQuery<string[]>({
    queryKey: ["/api/posts/trending-hashtags"],
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title={t("appName")} notificationCount={3} />

      <div className="max-w-2xl mx-auto">
        {/* Feed Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="sticky top-14 bg-background/95 backdrop-blur-sm border-b border-border z-20">
            <TabsList className="w-full justify-start rounded-none h-12 bg-transparent p-0">
              {user?.schoolId && (
                <TabsTrigger
                  value="school"
                  className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                  data-testid="tab-school-feed"
                >
                  {t("schoolFeed")}
                </TabsTrigger>
              )}
              <TabsTrigger
                value="public"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-public-feed"
              >
                {t("publicFeed")}
              </TabsTrigger>
              <TabsTrigger
                value="trending"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-trending"
              >
                <TrendingUp className="h-4 w-4 mr-1" />
                {t("trending")}
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="school" className="mt-0">
            <div className="p-4 space-y-4">
              {isLoading ? (
                <>
                  <PostSkeleton />
                  <PostSkeleton />
                  <PostSkeleton />
                </>
              ) : posts && posts.length > 0 ? (
                posts.map((post) => <PostCard key={post.id} post={post} />)
              ) : (
                <EmptyState message="No posts from your school yet. Be the first to share!" />
              )}
            </div>
          </TabsContent>

          <TabsContent value="public" className="mt-0">
            <div className="p-4 space-y-4">
              {isLoading ? (
                <>
                  <PostSkeleton />
                  <PostSkeleton />
                  <PostSkeleton />
                </>
              ) : posts && posts.length > 0 ? (
                posts.map((post) => <PostCard key={post.id} post={post} />)
              ) : (
                <EmptyState message="No posts yet. Share your thoughts with the community!" />
              )}
            </div>
          </TabsContent>

          <TabsContent value="trending" className="mt-0">
            <div className="p-4 space-y-4">
              {trending && trending.length > 0 && (
                <div className="bg-card rounded-2xl p-4 border border-border">
                  <h3 className="text-sm font-semibold text-foreground mb-3">Trending Hashtags</h3>
                  <div className="flex flex-wrap gap-2">
                    {trending.map((tag) => (
                      <Button
                        key={tag}
                        variant="secondary"
                        size="sm"
                        className="rounded-full"
                        data-testid={`button-hashtag-${tag}`}
                      >
                        #{tag}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              
              {isLoading ? (
                <>
                  <PostSkeleton />
                  <PostSkeleton />
                </>
              ) : posts && posts.length > 0 ? (
                posts.map((post) => <PostCard key={post.id} post={post} />)
              ) : (
                <EmptyState message="No trending posts right now. Check back later!" />
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Floating Action Button */}
      <Button
        size="icon"
        className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg"
        onClick={() => setCreatePostOpen(true)}
        data-testid="button-create-post"
      >
        <Plus className="h-6 w-6" />
      </Button>

      <CreatePostDialog open={createPostOpen} onOpenChange={setCreatePostOpen} />
      <BottomNav notificationCount={3} />
    </div>
  );
}

function PostSkeleton() {
  return (
    <div className="bg-card rounded-2xl p-4 border border-border space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="h-20 w-full" />
      <div className="flex gap-4">
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="bg-card rounded-2xl p-8 border border-border text-center">
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}
