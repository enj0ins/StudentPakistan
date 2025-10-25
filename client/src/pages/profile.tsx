import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/top-bar";
import { BottomNav } from "@/components/bottom-nav";
import { PostCard } from "@/components/post-card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit, Settings, LogOut, School as SchoolIcon, MapPin, Book } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { useLocation } from "wouter";
import type { PostWithDetails, UserWithSchool } from "@shared/schema";

export default function Profile() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("posts");

  const { data: profile, isLoading } = useQuery<UserWithSchool>({
    queryKey: ["/api/users/me"],
    enabled: !!user,
  });

  const { data: posts } = useQuery<PostWithDetails[]>({
    queryKey: ["/api/posts/user", user?.id],
    enabled: !!user,
  });

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <TopBar title={t("profile")} />
        <div className="p-4 space-y-4">
          <ProfileSkeleton />
        </div>
        <BottomNav />
      </div>
    );
  }

  if (!profile || !user) {
    return null;
  }

  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title={t("profile")} />

      <div className="max-w-2xl mx-auto">
        {/* Profile Header */}
        <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 p-6 border-b border-border">
          <div className="flex flex-col items-center text-center space-y-4">
            <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
              <AvatarImage src={profile.profilePicture || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2">
                <h1 className="text-2xl font-bold text-foreground">{profile.name}</h1>
                {profile.role === "admin" && (
                  <Badge variant="default">Admin</Badge>
                )}
              </div>
              <p className="text-muted-foreground">@{profile.username}</p>
            </div>

            {profile.bio && (
              <p className="text-sm text-foreground max-w-md">{profile.bio}</p>
            )}

            {/* Profile Stats */}
            <div className="flex items-center gap-4 text-sm">
              {profile.city && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{profile.city}</span>
                </div>
              )}
              {profile.school && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <SchoolIcon className="h-4 w-4" />
                  <span>{profile.school.name}</span>
                </div>
              )}
            </div>

            {/* Student-specific info */}
            {profile.role === "student" && (
              <div className="flex flex-wrap gap-2 justify-center">
                {profile.grade && (
                  <Badge variant="secondary">
                    {profile.grade}
                  </Badge>
                )}
                {profile.educationSystem && (
                  <Badge variant="secondary">
                    {profile.educationSystem === "matric" ? "Matric" : "O Levels"}
                  </Badge>
                )}
                {profile.board && (
                  <Badge variant="secondary">
                    {profile.board}
                  </Badge>
                )}
              </div>
            )}

            {/* Subjects */}
            {profile.subjects && profile.subjects.length > 0 && (
              <div className="flex flex-wrap gap-2 justify-center max-w-md">
                {profile.subjects.map((subject) => (
                  <Badge key={subject} variant="outline" className="gap-1">
                    <Book className="h-3 w-3" />
                    {subject}
                  </Badge>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button
                variant="default"
                onClick={() => setLocation("/profile/edit")}
                data-testid="button-edit-profile"
              >
                <Edit className="h-4 w-4 mr-2" />
                {t("edit")} Profile
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation("/settings")}
                data-testid="button-settings"
              >
                <Settings className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Profile Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="sticky top-14 bg-background/95 backdrop-blur-sm border-b border-border z-20">
            <TabsList className="w-full justify-start rounded-none h-12 bg-transparent p-0">
              <TabsTrigger
                value="posts"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-posts"
              >
                Posts
              </TabsTrigger>
              <TabsTrigger
                value="notes"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-notes"
              >
                Notes Shared
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="posts" className="mt-0">
            <div className="p-4 space-y-4">
              {posts && posts.length > 0 ? (
                posts.map((post) => <PostCard key={post.id} post={post} />)
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">No posts yet</p>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="notes" className="mt-0">
            <div className="p-4">
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No notes shared yet</p>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <BottomNav />
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center text-center space-y-4">
        <Skeleton className="h-24 w-24 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-16 w-64" />
      </div>
    </div>
  );
}
