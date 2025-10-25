import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/top-bar";
import { BottomNav } from "@/components/bottom-nav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, Users, BookOpen, Bell } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import type { School as SchoolType, TimetableEntry } from "@shared/schema";
import { DAYS_OF_WEEK } from "@/lib/constants";

export default function School() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const { data: school } = useQuery<SchoolType>({
    queryKey: ["/api/schools", user?.schoolId],
    enabled: !!user?.schoolId,
  });

  const { data: timetable } = useQuery<TimetableEntry[]>({
    queryKey: ["/api/timetable", user?.schoolId, user?.grade],
    enabled: !!user?.schoolId && !!user?.grade,
  });

  if (!user?.schoolId) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <TopBar title={t("school")} />
        <div className="max-w-2xl mx-auto p-4">
          <Card className="p-8 text-center space-y-4">
            <h3 className="text-lg font-semibold">Not Enrolled in a School</h3>
            <p className="text-muted-foreground">
              Join a school using a school code to access announcements, timetables, and more.
            </p>
            <Button>Join School</Button>
          </Card>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title={school?.name || t("school")} />

      <div className="max-w-4xl mx-auto">
        {/* School Header */}
        {school && (
          <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 p-6 border-b border-border">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2 border-background">
                <AvatarImage src={school.logo || undefined} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                  {school.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold text-foreground">{school.name}</h1>
                  {school.verified && (
                    <Badge variant="default">Verified</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{school.city}</p>
                <div className="flex gap-2 mt-2">
                  {school.educationSystems.map((system) => (
                    <Badge key={system} variant="secondary" className="text-xs">
                      {system === "matric" ? "Matric" : "O Levels"}
                    </Badge>
                  ))}
                  <Badge variant="secondary" className="text-xs">
                    {school.genderType === "co-ed" ? "Co-Ed" : school.genderType === "boys" ? "Boys" : "Girls"}
                  </Badge>
                </div>
              </div>
            </div>
            {school.description && (
              <p className="text-sm text-foreground mt-4">{school.description}</p>
            )}
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="announcements" className="w-full">
          <div className="sticky top-14 bg-background/95 backdrop-blur-sm border-b border-border z-20">
            <TabsList className="w-full justify-start rounded-none h-12 bg-transparent p-0">
              <TabsTrigger
                value="announcements"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-announcements"
              >
                <Bell className="h-4 w-4 mr-1" />
                Announcements
              </TabsTrigger>
              <TabsTrigger
                value="timetable"
                className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                data-testid="tab-timetable"
              >
                <Calendar className="h-4 w-4 mr-1" />
                Timetable
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="announcements" className="mt-0">
            <div className="p-4">
              <Card className="p-8 text-center">
                <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No announcements yet</p>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="timetable" className="mt-0">
            <div className="p-4 space-y-4">
              {timetable && timetable.length > 0 ? (
                <TimetableView entries={timetable} />
              ) : (
                <Card className="p-8 text-center">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No timetable available for your grade</p>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <BottomNav />
    </div>
  );
}

function TimetableView({ entries }: { entries: TimetableEntry[] }) {
  // Group entries by day
  const groupedByDay = entries.reduce((acc, entry) => {
    if (!acc[entry.dayOfWeek]) {
      acc[entry.dayOfWeek] = [];
    }
    acc[entry.dayOfWeek].push(entry);
    return acc;
  }, {} as Record<string, TimetableEntry[]>);

  // Sort each day's entries by period
  Object.keys(groupedByDay).forEach((day) => {
    groupedByDay[day].sort((a, b) => a.period - b.period);
  });

  return (
    <div className="space-y-3">
      {DAYS_OF_WEEK.map(({ value, label }) => {
        const dayEntries = groupedByDay[value] || [];
        if (dayEntries.length === 0) return null;

        return (
          <Card key={value} className="p-4" data-testid={`timetable-${value}`}>
            <h3 className="font-semibold text-foreground mb-3">{label}</h3>
            <div className="space-y-2">
              {dayEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover-elevate"
                  data-testid={`period-${entry.id}`}
                >
                  <div className="flex-shrink-0">
                    <Badge variant="outline" className="font-mono">
                      Period {entry.period}
                    </Badge>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{entry.subject}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>
                        {entry.startTime} - {entry.endTime}
                      </span>
                      {entry.teacher && (
                        <>
                          <span>•</span>
                          <span>{entry.teacher}</span>
                        </>
                      )}
                      {entry.classroom && (
                        <>
                          <span>•</span>
                          <span>Room {entry.classroom}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {entry.onlineClassLink && (
                    <Button size="sm" variant="default" data-testid="button-join-class">
                      Join Class
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
