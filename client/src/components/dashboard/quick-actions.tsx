import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Upload, BarChart3 } from "lucide-react";
import { useLocation } from "wouter";

export default function QuickActions() {
  const [, setLocation] = useLocation();

  const handleCreateFromTemplate = () => {
    setLocation("/templates");
  };

  const handleUploadDocument = () => {
    // In a real app, this would trigger a file upload dialog
    console.log("Upload document functionality would be implemented here");
  };

  const handleViewReports = () => {
    setLocation("/analytics");
  };

  const quickActions = [
    {
      id: "create-template",
      title: "Create from Template",
      icon: Plus,
      iconColor: "text-primary",
      bgColor: "bg-primary/10",
      onClick: handleCreateFromTemplate,
      testId: "button-create-from-template"
    },
    {
      id: "upload-document", 
      title: "Upload Document",
      icon: Upload,
      iconColor: "text-secondary",
      bgColor: "bg-secondary/10", 
      onClick: handleUploadDocument,
      testId: "button-upload-document"
    },
    {
      id: "view-reports",
      title: "View Reports", 
      icon: BarChart3,
      iconColor: "text-neutral",
      bgColor: "bg-neutral/10",
      onClick: handleViewReports,
      testId: "button-view-reports"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.id}
              variant="outline"
              className="w-full justify-start h-auto p-3 hover:bg-gray-50 transition-colors"
              onClick={action.onClick}
              data-testid={action.testId}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 ${action.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${action.iconColor}`} />
                </div>
                <span className="font-medium text-dark-slate">{action.title}</span>
              </div>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}
