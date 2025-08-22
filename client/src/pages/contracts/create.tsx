import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, FileText, Layout } from "lucide-react";

export default function ContractCreate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [contractData, setContractData] = useState({
    title: "",
    description: "",
    counterparty: "",
    counterpartyEmail: "",
    contractValue: "",
    startDate: "",
    endDate: "",
    priority: "MEDIUM" as const,
  });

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

  const { data: templates } = useQuery({
    queryKey: ["/api/templates"],
    retry: false,
  });

  const createContractMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/contracts", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Contract created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
      setLocation("/contracts");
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
        description: "Failed to create contract",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contractData.title || !contractData.counterparty) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createContractMutation.mutate({
      ...contractData,
      templateId: selectedTemplate || null,
      contractValue: contractData.contractValue ? parseFloat(contractData.contractValue) : null,
      startDate: contractData.startDate || null,
      endDate: contractData.endDate || null,
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setContractData(prev => ({ ...prev, [field]: value }));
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

  return (
    <div className="flex h-screen overflow-hidden bg-light-grey">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <Topbar 
          title="Create New Contract"
          description="Create a contract from a template or start from scratch."
          actions={
            <Button
              variant="outline"
              onClick={() => setLocation("/contracts")}
              data-testid="button-back-contracts"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Contracts
            </Button>
          }
        />
        
        <div className="flex-1 overflow-auto p-6">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6">
            {/* Contract Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Choose Contract Type</CardTitle>
                <CardDescription>
                  Select a template or create a blank contract
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <Button
                    type="button"
                    variant={!selectedTemplate ? "default" : "outline"}
                    className="p-6 h-auto justify-start"
                    onClick={() => setSelectedTemplate("")}
                    data-testid="button-blank-contract"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-neutral/10 rounded-lg flex items-center justify-center">
                        <FileText className="w-6 h-6 text-neutral" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold">Blank Contract</p>
                        <p className="text-sm text-muted-foreground">Start from scratch</p>
                      </div>
                    </div>
                  </Button>
                  
                  <Button
                    type="button"
                    variant={selectedTemplate ? "default" : "outline"}
                    className="p-6 h-auto justify-start"
                    onClick={() => setSelectedTemplate("template")}
                    data-testid="button-from-template"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Layout className="w-6 h-6 text-primary" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold">From Template</p>
                        <p className="text-sm text-muted-foreground">Use pre-built templates</p>
                      </div>
                    </div>
                  </Button>
                </div>

                {selectedTemplate && (
                  <div>
                    <Label htmlFor="template">Select Template</Label>
                    <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                      <SelectTrigger data-testid="select-template">
                        <SelectValue placeholder="Choose a template" />
                      </SelectTrigger>
                      <SelectContent>
                        {templates?.map((template: any) => (
                          <SelectItem key={template.id} value={template.id}>
                            {template.name} - {template.category}
                          </SelectItem>
                        )) || (
                          <>
                            <SelectItem value="service-agreement">Service Agreement - Commercial</SelectItem>
                            <SelectItem value="nda">Non-Disclosure Agreement - Legal</SelectItem>
                            <SelectItem value="employment">Employment Contract - HR</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Contract Details */}
            <Card>
              <CardHeader>
                <CardTitle>Contract Details</CardTitle>
                <CardDescription>
                  Enter the basic information for your contract
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Contract Title *</Label>
                    <Input
                      id="title"
                      value={contractData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                      placeholder="Enter contract title"
                      required
                      data-testid="input-contract-title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="counterparty">Counterparty *</Label>
                    <Input
                      id="counterparty"
                      value={contractData.counterparty}
                      onChange={(e) => handleInputChange("counterparty", e.target.value)}
                      placeholder="Company or individual name"
                      required
                      data-testid="input-counterparty"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={contractData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Brief description of the contract"
                    rows={3}
                    data-testid="textarea-description"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="contractValue">Contract Value</Label>
                    <Input
                      id="contractValue"
                      type="number"
                      step="0.01"
                      value={contractData.contractValue}
                      onChange={(e) => handleInputChange("contractValue", e.target.value)}
                      placeholder="0.00"
                      data-testid="input-contract-value"
                    />
                  </div>
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={contractData.startDate}
                      onChange={(e) => handleInputChange("startDate", e.target.value)}
                      data-testid="input-start-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={contractData.endDate}
                      onChange={(e) => handleInputChange("endDate", e.target.value)}
                      data-testid="input-end-date"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="counterpartyEmail">Counterparty Email</Label>
                    <Input
                      id="counterpartyEmail"
                      type="email"
                      value={contractData.counterpartyEmail}
                      onChange={(e) => handleInputChange("counterpartyEmail", e.target.value)}
                      placeholder="contact@company.com"
                      data-testid="input-counterparty-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={contractData.priority} onValueChange={(value) => handleInputChange("priority", value)}>
                      <SelectTrigger data-testid="select-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="URGENT">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-end space-x-4">
              <Button 
                type="button" 
                variant="outline"
                onClick={() => setLocation("/contracts")}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={createContractMutation.isPending}
                className="bg-primary hover:bg-primary/90"
                data-testid="button-create-contract"
              >
                {createContractMutation.isPending ? "Creating..." : "Create Contract"}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
