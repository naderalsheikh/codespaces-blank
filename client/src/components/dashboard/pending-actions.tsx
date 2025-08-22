import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, CheckCircle, Clock } from "lucide-react";

interface PendingAction {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
}

export default function PendingActions() {
  // Mock data for demonstration - in real app this would come from props/API
  const pendingActions: PendingAction[] = [
    {
      id: "1",
      title: "Review TechCorp Service Agreement",
      description: "Pending legal review for clause modifications",
      dueDate: "Due in 2 hours",
      priority: "urgent"
    },
    {
      id: "2", 
      title: "Sign Marketing Partnership",
      description: "Final signatures required from both parties",
      dueDate: "Due tomorrow",
      priority: "high"
    },
    {
      id: "3",
      title: "Approve NDA Template Update", 
      description: "New template version awaiting approval",
      dueDate: "Due in 3 days",
      priority: "medium"
    }
  ];

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="w-2 h-2 text-accent" />;
      case 'high': return <Clock className="w-2 h-2 text-orange-500" />;
      case 'medium': return <CheckCircle className="w-2 h-2 text-secondary" />;
      default: return <Clock className="w-2 h-2 text-primary" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-accent';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-secondary';
      default: return 'text-primary';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {pendingActions.map((action) => (
          <div key={action.id} className="flex items-start space-x-3">
            <div className="flex-shrink-0 mt-2">
              {getPriorityIcon(action.priority)}
            </div>
            <div className="flex-1 min-w-0">
              <p 
                className="text-sm font-medium text-dark-slate"
                data-testid={`text-action-title-${action.id}`}
              >
                {action.title}
              </p>
              <p 
                className="text-xs text-neutral mt-1"
                data-testid={`text-action-description-${action.id}`}
              >
                {action.description}
              </p>
              <p 
                className={`text-xs mt-1 font-medium ${getPriorityColor(action.priority)}`}
                data-testid={`text-action-due-date-${action.id}`}
              >
                {action.dueDate}
              </p>
            </div>
          </div>
        ))}
        
        {pendingActions.length === 0 && (
          <div className="text-center py-6">
            <CheckCircle className="w-12 h-12 text-secondary mx-auto mb-2" />
            <p className="text-sm text-neutral">No pending actions</p>
            <p className="text-xs text-neutral">You're all caught up!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
