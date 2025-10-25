import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/top-bar";
import { BottomNav } from "@/components/bottom-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, Search, Upload, CheckCircle } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { COMMON_SUBJECTS } from "@/lib/constants";
import type { NoteWithDetails } from "@shared/schema";

export default function Notes() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState("all");

  const { data: notes, isLoading } = useQuery<NoteWithDetails[]>({
    queryKey: ["/api/notes", selectedSubject, selectedGrade, searchQuery],
  });

  const filteredNotes = notes?.filter((note) => {
    const matchesSearch = !searchQuery || 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubject === "all" || note.subject === selectedSubject;
    const matchesGrade = selectedGrade === "all" || note.grade === selectedGrade;
    return matchesSearch && matchesSubject && matchesGrade;
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title={t("notes")} />

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {/* Search and Filters */}
        <Card className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search notes by title or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-notes"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-[180px]" data-testid="select-subject">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {COMMON_SUBJECTS.map((subject) => (
                  <SelectItem key={subject} value={subject}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedGrade} onValueChange={setSelectedGrade}>
              <SelectTrigger className="w-[140px]" data-testid="select-grade">
                <SelectValue placeholder="All Grades" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Grades</SelectItem>
                <SelectItem value="9th">9th</SelectItem>
                <SelectItem value="10th">10th</SelectItem>
                <SelectItem value="11th">11th (1st Year)</SelectItem>
                <SelectItem value="12th">12th (2nd Year)</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="default" className="ml-auto" data-testid="button-upload-note">
              <Upload className="h-4 w-4 mr-2" />
              Upload Note
            </Button>
          </div>
        </Card>

        {/* Subject Quick Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            variant={selectedSubject === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedSubject("all")}
            data-testid="button-filter-all"
          >
            All
          </Button>
          {["Mathematics", "Physics", "Chemistry", "Biology", "English", "Urdu"].map((subject) => (
            <Button
              key={subject}
              variant={selectedSubject === subject ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedSubject(subject)}
              data-testid={`button-filter-${subject}`}
            >
              {subject}
            </Button>
          ))}
        </div>

        {/* Notes Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            <NoteSkeleton />
            <NoteSkeleton />
            <NoteSkeleton />
            <NoteSkeleton />
          </div>
        ) : filteredNotes && filteredNotes.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {searchQuery
                ? "No notes found matching your search"
                : "No notes available yet. Upload some to get started!"}
            </p>
          </Card>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function NoteCard({ note }: { note: NoteWithDetails }) {
  return (
    <Card className="p-4 space-y-3 hover-elevate active-elevate-2 transition-all cursor-pointer" data-testid={`note-card-${note.id}`}>
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-foreground truncate">{note.title}</h3>
            {note.verified && (
              <Badge variant="default" className="gap-1 flex-shrink-0">
                <CheckCircle className="h-3 w-3" />
                Verified
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
            <Badge variant="secondary" className="text-xs">
              {note.subject}
            </Badge>
            {note.grade && (
              <Badge variant="secondary" className="text-xs">
                {note.grade}
              </Badge>
            )}
            {note.educationSystem && (
              <Badge variant="secondary" className="text-xs">
                {note.educationSystem === "matric" ? "Matric" : "O Levels"}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {note.description && (
        <p className="text-sm text-muted-foreground line-clamp-2">{note.description}</p>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>By {note.uploader.name}</span>
          <span>•</span>
          <span>{note.downloadCount} downloads</span>
        </div>
        <Button size="sm" variant="outline" data-testid="button-download">
          <Download className="h-3 w-3 mr-1" />
          Download
        </Button>
      </div>
    </Card>
  );
}

function NoteSkeleton() {
  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-start gap-3">
        <Skeleton className="h-12 w-12 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <div className="flex gap-1">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-16" />
          </div>
        </div>
      </div>
      <Skeleton className="h-10 w-full" />
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-20" />
      </div>
    </Card>
  );
}
