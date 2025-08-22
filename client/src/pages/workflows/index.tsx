import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Workflow, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function Workflows() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  const { data: workflows, isLoading, error } = useQuery({
    queryKey: ["/api/workflows"],
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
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
  }, [error, toast]);

  // Mock workflows for demonstration
  const mockWorkflows = [
    {
      id: "1",
      name: "Legal Review",
      description: "Contract requires legal team review and approval",
      status: "PENDING",
      contractId: "contract-1",
      contractTitle: "Service Agreement - TechCorp Inc.",
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      assignedTo: "Legal Team"
    },
    {
      id: "2", 
      name: "Executive Approval",
      description: "High-value contract requires executive sign-off",
      status: "PENDING",
      contractId: "contract-2",
      contractTitle: "Partnership Agreement - Innovation Labs",
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      assignedTo: "CEO"
    },
    {
      id: "3",
      name: "Finance Review",
      description: "Budget approval for contract terms",
      status: "APPROVED",
      contractId: "contract-3",
      contractTitle: "Software License - CloudTech",
      completedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
      assignedTo: "Finance Team"
    },
    {
      id: "4",
      name: "Compliance Check",
      description: "Ensure contract meets regulatory requirements",
      status: "REJECTED", 
      contractId: "contract-4",
      contractTitle: "Data Processing Agreement",
      completedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
      assignedTo: "Compliance Team"
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'APPROVED': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'REJECTED': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'COMPLETED': return <CheckCircle className="w-4 h-4 text-green-600" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800'; 
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-light-grey flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral">Loading...</p>
        </div>
      </div>
    );
  }

  const displayWorkflows = workflows && workflows.length > 0 ? workflows : mockWorkflows;

  return (
    <div className="flex h-screen overflow-hidden bg-light-grey">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <Topbar 
          title="Workflows"
          description="Manage approval workflows and track contract progress."
          actions={
            <Button className="bg-primary text-white hover:bg-primary/90" data-testid="button-create-workflow">
              <Plus className="w-4 h-4 mr-2" />
              New Workflow
            </Button>
          }
        />
        
        <div className="flex-1 overflow-auto p-6">
          {/* Workflow Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral">Pending</p>
                    <p className="text-2xl font-bold text-dark-slate" data-testid="stat-pending-workflows">
                      {displayWorkflows.filter((w: any) => w.status === 'PENDING').length}
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral">Approved</p>
                    <p className="text-2xl font-bold text-dark-slate" data-testid="stat-approved-workflows">
                      {displayWorkflows.filter((w: any) => w.status === 'APPROVED').length}
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral">Rejected</p>
                    <p className="text-2xl font-bold text-dark-slate" data-testid="stat-rejected-workflows">
                      {displayWorkflows.filter((w: any) => w.status === 'REJECTED').length}
                    </p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral">Total</p>
                    <p className="text-2xl font-bold text-dark-slate" data-testid="stat-total-workflows">
                      {displayWorkflows.length}
                    </p>
                  </div>
                  <Workflow className="w-8 h-8 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-4"></div>
                    <div className="flex space-x-2">
                      <div className="h-6 w-16 bg-gray-200 rounded"></div>
                      <div className="h-6 w-20 bg-gray-200 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : displayWorkflows && displayWorkflows.length > 0 ? (
            <div className="space-y-4">
              {displayWorkflows.map((workflow: any) => (
                <Card key={workflow.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          {getStatusIcon(workflow.status)}
                          <h3 className="text-lg font-semibold text-dark-slate" data-testid={`text-workflow-name-${workflow.id}`}>
                            {workflow.name}
                          </h3>
                          <Badge className={getStatusColor(workflow.status)} data-testid={`badge-status-${workflow.id}`}>
                            {workflow.status}
                          </Badge>
                        </div>
                        
                        <p className="text-neutral mb-3" data-testid={`text-workflow-description-${workflow.id}`}>
                          {workflow.description}
                        </p>
                        
                        <div className="space-y-2">
                          <p className="text-sm">
                            <span className="text-neutral">Contract:</span>{' '}
                            <span className="font-medium" data-testid={`text-contract-title-${workflow.id}`}>
                              {workflow.contractTitle}
                            </span>
                          </p>
                          
                          <p className="text-sm">
                            <span className="text-neutral">Assigned to:</span>{' '}
                            <span className="font-medium" data-testid={`text-assigned-to-${workflow.id}`}>
                              {workflow.assignedTo}
                            </span>
                          </p>
                          
                          <p className="text-sm">
                            <span className="text-neutral">Created:</span>{' '}
                            <span className="font-medium" data-testid={`text-created-at-${workflow.id}`}>
                              {format(new Date(workflow.createdAt), 'MMM dd, yyyy')}
                            </span>
                          </p>
                          
                          {workflow.dueDate && (
                            <p className="text-sm">
                              <span className="text-neutral">Due:</span>{' '}
                              <span className="font-medium" data-testid={`text-due-date-${workflow.id}`}>
                                {format(new Date(workflow.dueDate), 'MMM dd, yyyy')}
                              </span>
                            </p>
                          )}
                          
                          {workflow.completedDate && (
                            <p className="text-sm">
                              <span className="text-neutral">Completed:</span>{' '}
                              <span className="font-medium" data-testid={`text-completed-date-${workflow.id}`}>
                                {format(new Date(workflow.completedDate), 'MMM dd, yyyy')}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        {workflow.status === 'PENDING' && (
                          <>
                            <Button variant="outline" size="sm" data-testid={`button-approve-${workflow.id}`}>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button variant="outline" size="sm" data-testid={`button-reject-${workflow.id}`}>
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </Button>
                          </>
                        )}
                        <Button variant="outline" size="sm" data-testid={`button-view-${workflow.id}`}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Workflow className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-dark-slate mb-2">No Workflows Found</h3>
              <p className="text-neutral mb-6 max-w-md mx-auto">
                Create approval workflows to streamline your contract review process.
              </p>
              <Button className="bg-primary text-white hover:bg-primary/90" data-testid="button-create-first-workflow">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Workflow
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
