import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import Dashboard from "@/pages/dashboard";
import Chat from "@/pages/chat";
import Knowledge from "@/pages/knowledge";
import AICompanion from "@/pages/ai-companion";
import Insights from "@/pages/insights";
import History from "@/pages/history";
import Settings from "@/pages/settings";
import Trends from "@/pages/trends";
import TrendDetail from "@/pages/trend-detail";
import ImplementationPreview from "@/pages/implementation-preview";
import ImplementationDetail from "@/pages/implementation-detail";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/chat" component={Chat} />
      <Route path="/knowledge" component={Knowledge} />
      <Route path="/ai-companion" component={AICompanion} />
      <Route path="/insights" component={Insights} />
      <Route path="/history" component={History} />
      <Route path="/trends" component={Trends} />
      <Route path="/trends/:id" component={TrendDetail} />
      <Route path="/implementation/preview/:conceptId" component={ImplementationPreview} />
      <Route path="/implementation/:id" component={ImplementationDetail} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "240px",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1">
                <header className="flex items-center justify-between px-4 py-3 border-b bg-background">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-y-auto p-4 md:p-6">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
