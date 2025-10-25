import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/top-bar";
import { BottomNav } from "@/components/bottom-nav";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search as SearchIcon, Users, FileText, School as SchoolIcon, TrendingUp } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { apiRequest } from "@/lib/queryClient";
import type { User, Note, School } from "@shared/schema";

export default function Search() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const { data: results, isLoading } = useQuery({
    queryKey: ["/api/search", searchQuery],
    enabled: searchQuery.length >= 2,
    queryFn: async () => {
      const data = await apiRequest("GET", `/api/search?q=${encodeURIComponent(searchQuery)}`);
      return data as { users: User[]; notes: Note[]; schools: School[]; hashtags: string[] };
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title={t("search")} />

      <div className="max-w-2xl mx-auto p-4 space-y-4">
        {/* Search Input */}
        <form onSubmit={handleSearch}>
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search students, notes, schools, or hashtags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
              data-testid="input-search"
              autoFocus
            />
          </div>
        </form>

        {/* Search Results */}
        {searchQuery.length >= 2 && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full justify-start rounded-none h-12 bg-transparent p-0 border-b">
              <TabsTrigger
                value="all"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-all"
              >
                All
              </TabsTrigger>
              <TabsTrigger
                value="users"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-users"
              >
                <Users className="h-4 w-4 mr-1" />
                Students
              </TabsTrigger>
              <TabsTrigger
                value="notes"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-notes"
              >
                <FileText className="h-4 w-4 mr-1" />
                Notes
              </TabsTrigger>
              <TabsTrigger
                value="schools"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-schools"
              >
                <SchoolIcon className="h-4 w-4 mr-1" />
                Schools
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4 space-y-4">
              {isLoading ? (
                <LoadingState />
              ) : results ? (
                <>
                  {results.users.length > 0 && (
                    <Section title="Students" icon={<Users className="h-5 w-5" />}>
                      {results.users.slice(0, 3).map((user) => (
                        <UserCard key={user.id} user={user} />
                      ))}
                    </Section>
                  )}
                  {results.notes.length > 0 && (
                    <Section title="Notes" icon={<FileText className="h-5 w-5" />}>
                      {results.notes.slice(0, 3).map((note) => (
                        <NoteItem key={note.id} note={note} />
                      ))}
                    </Section>
                  )}
                  {results.schools.length > 0 && (
                    <Section title="Schools" icon={<SchoolIcon className="h-5 w-5" />}>
                      {results.schools.slice(0, 3).map((school) => (
                        <SchoolCard key={school.id} school={school} />
                      ))}
                    </Section>
                  )}
                  {results.hashtags.length > 0 && (
                    <Section title="Trending Hashtags" icon={<TrendingUp className="h-5 w-5" />}>
                      <div className="flex flex-wrap gap-2">
                        {results.hashtags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-sm">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    </Section>
                  )}
                  {results.users.length === 0 && results.notes.length === 0 && 
                   results.schools.length === 0 && results.hashtags.length === 0 && (
                    <EmptyState />
                  )}
                </>
              ) : (
                <EmptyState />
              )}
            </TabsContent>

            <TabsContent value="users" className="mt-4 space-y-3">
              {isLoading ? (
                <LoadingState />
              ) : results?.users && results.users.length > 0 ? (
                results.users.map((user) => <UserCard key={user.id} user={user} />)
              ) : (
                <EmptyState message="No students found" />
              )}
            </TabsContent>

            <TabsContent value="notes" className="mt-4 space-y-3">
              {isLoading ? (
                <LoadingState />
              ) : results?.notes && results.notes.length > 0 ? (
                results.notes.map((note) => <NoteItem key={note.id} note={note} />)
              ) : (
                <EmptyState message="No notes found" />
              )}
            </TabsContent>

            <TabsContent value="schools" className="mt-4 space-y-3">
              {isLoading ? (
                <LoadingState />
              ) : results?.schools && results.schools.length > 0 ? (
                results.schools.map((school) => <SchoolCard key={school.id} school={school} />)
              ) : (
                <EmptyState message="No schools found" />
              )}
            </TabsContent>
          </Tabs>
        )}

        {/* Initial State */}
        {searchQuery.length < 2 && (
          <Card className="p-12 text-center">
            <SearchIcon className="h-16 w-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-muted-foreground">
              Start typing to search for students, notes, schools, or hashtags
            </p>
          </Card>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground px-2">
        {icon}
        <h3>{title}</h3>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function UserCard({ user }: { user: User }) {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="p-4 hover-elevate active-elevate-2 transition-all cursor-pointer" data-testid={`user-card-${user.id}`}>
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={user.profilePicture || undefined} />
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-foreground truncate">{user.name}</p>
            {user.role === "admin" && (
              <Badge variant="secondary" className="text-xs">Admin</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">@{user.username}</p>
          {user.city && (
            <p className="text-xs text-muted-foreground">{user.city}</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function NoteItem({ note }: { note: Note }) {
  return (
    <Card className="p-3 hover-elevate transition-all cursor-pointer" data-testid={`note-item-${note.id}`}>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <FileText className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">{note.title}</p>
          <div className="flex gap-1">
            <Badge variant="secondary" className="text-xs">{note.subject}</Badge>
            {note.grade && <Badge variant="secondary" className="text-xs">{note.grade}</Badge>}
          </div>
        </div>
      </div>
    </Card>
  );
}

function SchoolCard({ school }: { school: School }) {
  const initial = school.name.charAt(0).toUpperCase();

  return (
    <Card className="p-4 hover-elevate active-elevate-2 transition-all cursor-pointer" data-testid={`school-card-${school.id}`}>
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={school.logo || undefined} />
          <AvatarFallback className="bg-accent/10 text-accent-foreground font-semibold">
            {initial}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-foreground truncate">{school.name}</p>
            {school.verified && (
              <Badge variant="default" className="text-xs">Verified</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{school.city}</p>
        </div>
      </div>
    </Card>
  );
}

function LoadingState() {
  return (
    <div className="space-y-2">
      <Card className="p-4 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-3 bg-muted rounded w-1/4" />
          </div>
        </div>
      </Card>
    </div>
  );
}

function EmptyState({ message = "No results found" }: { message?: string }) {
  return (
    <Card className="p-8 text-center">
      <p className="text-muted-foreground">{message}</p>
    </Card>
  );
}
