import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import PrincipalDashboard from "@/pages/principal-dashboard";
import TeacherDashboard from "@/pages/teacher-dashboard";
import ParentPortal from "@/pages/parent-portal";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-graduation-cap text-white text-2xl"></i>
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/parent" component={ParentPortal} />
        </>
      ) : (
        <>
          <Route path="/" component={() => {
            if (user?.role === 'principal') return <PrincipalDashboard />;
            if (user?.role === 'teacher') return <TeacherDashboard />;
            return <Landing />;
          }} />
          <Route path="/principal" component={PrincipalDashboard} />
          <Route path="/teacher" component={TeacherDashboard} />
          <Route path="/parent" component={ParentPortal} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
