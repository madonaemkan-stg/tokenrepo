import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import { ThemeProvider } from "@/context/ThemeContext";
import { AdminKeyProvider } from "@/context/AdminKeyContext";
import { AdminKeyGate } from "@/components/auth/AdminKeyGate";
import { AppShell } from "@/components/layout/AppShell";
import { CommandPalette } from "@/components/shared/CommandPalette";

import DashboardPage from "@/pages/DashboardPage";
import UsersPage from "@/pages/UsersPage";
import UserDetailPage from "@/pages/UserDetailPage";
import TenantsPage from "@/pages/TenantsPage";
import AuthEventsPage from "@/pages/AuthEventsPage";
import SettingsPage from "@/pages/SettingsPage";
import NotFoundPage from "@/pages/NotFoundPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function AuthenticatedApp() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={DashboardPage} />
        <Route path="/users" component={UsersPage} />
        <Route path="/users/:userId">
          {(params) => <UserDetailPage params={params} />}
        </Route>
        <Route path="/tenants" component={TenantsPage} />
        <Route path="/auth-events" component={AuthEventsPage} />
        <Route path="/settings" component={SettingsPage} />
        <Route component={NotFoundPage} />
      </Switch>
      <CommandPalette />
    </AppShell>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="tokenpage-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AdminKeyProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <AdminKeyGate>
                <AuthenticatedApp />
              </AdminKeyGate>
            </WouterRouter>
            <Toaster richColors position="top-right" />
          </AdminKeyProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
