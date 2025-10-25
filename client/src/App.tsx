import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { LanguageProvider } from "@/lib/language-context";

// Pages
import Welcome from "@/pages/welcome";
import Login from "@/pages/login";
import SignupStudent from "@/pages/signup-student";
import SignupAdmin from "@/pages/signup-admin";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import Notes from "@/pages/notes";
import School from "@/pages/school";
import Search from "@/pages/search";
import Notifications from "@/pages/notifications";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component }: { component: () => JSX.Element }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function PublicRoute({ component: Component }: { component: () => JSX.Element }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Redirect to="/home" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={() => <PublicRoute component={Welcome} />} />
      <Route path="/login" component={() => <PublicRoute component={Login} />} />
      <Route path="/signup/student" component={() => <PublicRoute component={SignupStudent} />} />
      <Route path="/signup/admin" component={() => <PublicRoute component={SignupAdmin} />} />
      
      {/* Protected Routes */}
      <Route path="/home" component={() => <ProtectedRoute component={Home} />} />
      <Route path="/profile" component={() => <ProtectedRoute component={Profile} />} />
      <Route path="/notes" component={() => <ProtectedRoute component={Notes} />} />
      <Route path="/school" component={() => <ProtectedRoute component={School} />} />
      <Route path="/search" component={() => <ProtectedRoute component={Search} />} />
      <Route path="/notifications" component={() => <ProtectedRoute component={Notifications} />} />
      
      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <AuthProvider>
            <Toaster />
            <Router />
          </AuthProvider>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
