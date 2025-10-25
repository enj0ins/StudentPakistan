import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GraduationCap, School } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export default function Welcome() {
  const { t, language, setLanguage } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex flex-col">
      {/* Language Toggle */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLanguage(language === "en" ? "ur" : "en")}
          data-testid="button-language-toggle"
        >
          {language === "en" ? "اردو" : "English"}
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 space-y-8">
        {/* Logo and Tagline */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <GraduationCap className="h-12 w-12 text-primary" />
            <h1 className="text-4xl font-bold text-foreground">
              {t("appName")}
            </h1>
          </div>
          <p className="text-lg text-muted-foreground font-medium">
            {t("tagline")}
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="w-full max-w-md space-y-4">
          <Link href="/signup/student">
            <Card className="p-6 hover-elevate active-elevate-2 transition-all cursor-pointer border-2 hover:border-primary/50" data-testid="card-join-student">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="h-7 w-7 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground">
                    {t("joinAsStudent")}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Connect with classmates, access notes, and join your school community
                  </p>
                </div>
              </div>
            </Card>
          </Link>

          <Link href="/signup/admin">
            <Card className="p-6 hover-elevate active-elevate-2 transition-all cursor-pointer border-2 hover:border-accent/50" data-testid="card-join-admin">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-accent/10 flex items-center justify-center">
                  <School className="h-7 w-7 text-accent-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground">
                    {t("joinAsAdmin")}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Manage your school, post announcements, and organize classes
                  </p>
                </div>
              </div>
            </Card>
          </Link>
        </div>

        {/* Login Link */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline" data-testid="link-login">
              {t("login")}
            </Link>
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 text-center text-xs text-muted-foreground">
        <p>© 2025 Student Pakistan. Connecting students across Pakistan.</p>
      </div>
    </div>
  );
}
