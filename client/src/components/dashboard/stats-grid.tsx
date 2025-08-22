import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { File, Clock, CheckCircle, TrendingUp } from "lucide-react";

interface Stats {
  activeContracts: number;
  pendingApprovals: number;
  signedThisMonth: number;
  avgCycleTime: number;
}

interface StatsGridProps {
  stats?: Stats;
  isLoading?: boolean;
}

export default function StatsGrid({ stats, isLoading }: StatsGridProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="w-12 h-12 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statItems = [
    {
      title: "Active Contracts",
      value: stats.activeContracts,
      change: "+12%",
      changeLabel: "from last month",
      changeType: "positive" as const,
      icon: File,
      iconColor: "text-primary",
      bgColor: "bg-primary/10",
      testId: "stat-active-contracts"
    },
    {
      title: "Pending Approvals",
      value: stats.pendingApprovals,
      change: "Requires Attention",
      changeLabel: "",
      changeType: "warning" as const,
      icon: Clock,
      iconColor: "text-accent",
      bgColor: "bg-accent/10",
      testId: "stat-pending-approvals"
    },
    {
      title: "Signed This Month",
      value: stats.signedThisMonth,
      change: "+8%",
      changeLabel: "from last month",
      changeType: "positive" as const,
      icon: CheckCircle,
      iconColor: "text-secondary",
      bgColor: "bg-secondary/10",
      testId: "stat-signed-month"
    },
    {
      title: "Avg. Cycle Time",
      value: `${stats.avgCycleTime}`,
      suffix: "days",
      change: "-2.1 days",
      changeLabel: "improvement",
      changeType: "positive" as const,
      icon: TrendingUp,
      iconColor: "text-neutral",
      bgColor: "bg-neutral/10",
      testId: "stat-cycle-time"
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.testId} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-neutral text-sm font-medium mb-2">
                    {item.title}
                  </p>
                  <p 
                    className="text-3xl font-bold text-dark-slate mb-2"
                    data-testid={item.testId}
                  >
                    {item.value}
                    {item.suffix && (
                      <span className="text-lg text-neutral ml-1">{item.suffix}</span>
                    )}
                  </p>
                  <div className="flex items-center text-sm">
                    <span 
                      className={`font-medium ${
                        item.changeType === 'positive' 
                          ? 'text-secondary' 
                          : item.changeType === 'warning'
                          ? 'text-accent'
                          : 'text-neutral'
                      }`}
                    >
                      {item.change}
                    </span>
                    {item.changeLabel && (
                      <span className="text-neutral ml-1">{item.changeLabel}</span>
                    )}
                  </div>
                </div>
                <div className={`${item.bgColor} p-3 rounded-full`}>
                  <Icon className={`w-6 h-6 ${item.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
