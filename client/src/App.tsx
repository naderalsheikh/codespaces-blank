import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Contracts from "@/pages/contracts";
import ContractCreate from "@/pages/contracts/create";
import ContractDetail from "@/pages/contracts/[id]";
import Templates from "@/pages/templates";
import Workflows from "@/pages/workflows";
import Setup from "@/pages/setup";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  // If authenticated but no organization, show setup
  const needsOrganization = isAuthenticated && user && !user.organizationId;

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : needsOrganization ? (
        <Route path="*" component={Setup} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/contracts" component={Contracts} />
          <Route path="/contracts/create" component={ContractCreate} />
          <Route path="/contracts/:id" component={ContractDetail} />
          <Route path="/templates" component={Templates} />
          <Route path="/workflows" component={Workflows} />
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
