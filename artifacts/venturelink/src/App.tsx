import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";

import Home from "@/pages/home";
import Startups from "@/pages/startups";
import StartupDetail from "@/pages/startup-detail";
import Investors from "@/pages/investors";
import Entrepreneurs from "@/pages/entrepreneurs";
import Profile from "@/pages/profile";
import Connections from "@/pages/connections";
import Messages from "@/pages/messages";
import Onboarding from "@/pages/onboarding";
import Dashboard from "@/pages/dashboard";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/startups" component={Startups} />
        <Route path="/startups/:id" component={StartupDetail} />
        <Route path="/investors" component={Investors} />
        <Route path="/entrepreneurs" component={Entrepreneurs} />
        <Route path="/profile/:id" component={Profile} />
        <Route path="/connections" component={Connections} />
        <Route path="/messages" component={Messages} />
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/dashboard" component={Dashboard} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
