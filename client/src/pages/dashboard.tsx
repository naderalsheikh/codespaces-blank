import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";
import StatsGrid from "@/components/dashboard/stats-grid";
import RecentContracts from "@/components/dashboard/recent-contracts";
import PendingActions from "@/components/dashboard/pending-actions";
import QuickActions from "@/components/dashboard/quick-actions";
import type { Stats, ContractsResponse } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  const { data: contractsData, isLoading: contractsLoading } = useQuery<ContractsResponse>({
    queryKey: ["/api/contracts", { limit: 5 }],
    retry: false,
  });

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-light-grey flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-light-grey">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <Topbar 
          title="Dashboard"
          description="Welcome back. Here's what's happening with your contracts."
        />
        
        <div className="flex-1 overflow-auto p-6">
          {/* Stats Grid */}
          <StatsGrid stats={stats} />
          
          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Contracts */}
            <div className="lg:col-span-2">
              <RecentContracts 
                contracts={contractsData?.contracts || []} 
                isLoading={contractsLoading}
              />
            </div>

            {/* Sidebar Widgets */}
            <div className="space-y-6">
              <PendingActions />
              <QuickActions />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
