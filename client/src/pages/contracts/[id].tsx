import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Edit, Download, Share, Trash2, Clock, DollarSign, User, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function ContractDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const contractId = params.id;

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

  const { data: contract, isLoading, error } = useQuery({
    queryKey: ["/api/contracts", contractId],
    retry: false,
  });

  const { data: documents } = useQuery({
    queryKey: ["/api/contracts", contractId, "documents"],
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      await apiRequest("PATCH", `/api/contracts/${contractId}`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Contract status updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/contracts", contractId] });
      queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update contract status",
        variant: "destructive",
      });
    },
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      case 'IN_REVIEW': return 'bg-blue-100 text-blue-800';
      case 'PENDING_APPROVAL': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'SIGNED': return 'bg-purple-100 text-purple-800';
      case 'ACTIVE': return 'bg-emerald-100 text-emerald-800';
      case 'EXPIRED': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'URGENT': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-light-grey flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral">Loading contract...</p>
        </div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="min-h-screen bg-light-grey flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-dark-slate mb-2">Contract not found</h2>
          <Button onClick={() => setLocation("/contracts")} data-testid="button-back-to-contracts">
            Back to Contracts
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-light-grey">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <Topbar 
          title={contract.title}
          description={`Contract ID: ${contract.id}`}
          actions={
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" data-testid="button-download">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button variant="outline" size="sm" data-testid="button-share">
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm" data-testid="button-edit">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation("/contracts")}
                data-testid="button-back-contracts"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </div>
          }
        />
        
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Contract Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <h1 className="text-2xl font-bold text-dark-slate" data-testid="text-contract-title">
                        {contract.title}
                      </h1>
                      <Badge className={getStatusColor(contract.status)} data-testid="badge-status">
                        {contract.status?.replace('_', ' ')}
                      </Badge>
                      <Badge className={getPriorityColor(contract.priority)} data-testid="badge-priority">
                        {contract.priority}
                      </Badge>
                    </div>
                    <p className="text-neutral" data-testid="text-contract-description">
                      {contract.description || "No description available"}
                    </p>
                  </div>
                  
                  <div className="flex flex-col space-y-2">
                    <Select 
                      value={contract.status} 
                      onValueChange={(value) => updateStatusMutation.mutate(value)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <SelectTrigger className="w-48" data-testid="select-update-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DRAFT">Draft</SelectItem>
                        <SelectItem value="IN_REVIEW">In Review</SelectItem>
                        <SelectItem value="PENDING_APPROVAL">Pending Approval</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="SIGNED">Signed</SelectItem>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="EXPIRED">Expired</SelectItem>
                        <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Contract Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-neutral" />
                    <div>
                      <p className="text-sm text-neutral">Counterparty</p>
                      <p className="font-medium" data-testid="text-counterparty">
                        {contract.counterparty || "Not specified"}
                      </p>
                    </div>
                  </div>
                  
                  {contract.counterpartyEmail && (
                    <div className="flex items-center space-x-3">
                      <User className="w-5 h-5 text-neutral" />
                      <div>
                        <p className="text-sm text-neutral">Email</p>
                        <p className="font-medium" data-testid="text-counterparty-email">
                          {contract.counterpartyEmail}
                        </p>
                      </div>
                    </div>
                  )}

                  {contract.contractValue && (
                    <div className="flex items-center space-x-3">
                      <DollarSign className="w-5 h-5 text-neutral" />
                      <div>
                        <p className="text-sm text-neutral">Contract Value</p>
                        <p className="font-medium" data-testid="text-contract-value">
                          ${parseFloat(contract.contractValue).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-3">
                    <Clock className="w-5 h-5 text-neutral" />
                    <div>
                      <p className="text-sm text-neutral">Version</p>
                      <p className="font-medium" data-testid="text-version">
                        v{contract.version}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle>Timeline</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-neutral" />
                    <div>
                      <p className="text-sm text-neutral">Created</p>
                      <p className="font-medium" data-testid="text-created-at">
                        {format(new Date(contract.createdAt), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>

                  {contract.startDate && (
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-neutral" />
                      <div>
                        <p className="text-sm text-neutral">Start Date</p>
                        <p className="font-medium" data-testid="text-start-date">
                          {format(new Date(contract.startDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                  )}

                  {contract.endDate && (
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-neutral" />
                      <div>
                        <p className="text-sm text-neutral">End Date</p>
                        <p className="font-medium" data-testid="text-end-date">
                          {format(new Date(contract.endDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                  )}

                  {contract.signedDate && (
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-neutral" />
                      <div>
                        <p className="text-sm text-neutral">Signed</p>
                        <p className="font-medium" data-testid="text-signed-date">
                          {format(new Date(contract.signedDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Contract Content */}
            <Card>
              <CardHeader>
                <CardTitle>Contract Content</CardTitle>
                <CardDescription>
                  Contract terms and conditions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-50 rounded-lg p-6 min-h-64" data-testid="contract-content">
                  {contract.content ? (
                    <div className="whitespace-pre-wrap text-sm">
                      {contract.content}
                    </div>
                  ) : (
                    <div className="text-center text-neutral">
                      <p>No content available. Click Edit to add contract content.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Documents */}
            <Card>
              <CardHeader>
                <CardTitle>Attachments</CardTitle>
                <CardDescription>
                  Documents and files related to this contract
                </CardDescription>
              </CardHeader>
              <CardContent>
                {documents && documents.length > 0 ? (
                  <div className="space-y-2">
                    {documents.map((doc: any) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                        <div>
                          <p className="font-medium" data-testid={`text-document-${doc.id}`}>
                            {doc.originalName}
                          </p>
                          <p className="text-sm text-neutral">
                            {(doc.fileSize / 1024).toFixed(1)} KB • {format(new Date(doc.createdAt), 'MMM dd, yyyy')}
                          </p>
                        </div>
                        <Button variant="outline" size="sm" data-testid={`button-download-${doc.id}`}>
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-neutral py-8">
                    <p>No documents attached to this contract.</p>
                    <Button variant="outline" className="mt-4" data-testid="button-upload-document">
                      Upload Document
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>
                  Available actions for this contract
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" data-testid="button-duplicate">
                    Duplicate Contract
                  </Button>
                  <Button variant="outline" data-testid="button-create-workflow">
                    Create Workflow
                  </Button>
                  <Button variant="outline" data-testid="button-generate-pdf">
                    Generate PDF
                  </Button>
                  <Separator orientation="vertical" className="h-6" />
                  <Button variant="destructive" data-testid="button-delete-contract">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Contract
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
