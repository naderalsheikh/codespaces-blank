import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Layout } from "lucide-react";

interface CreateContractModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (contractId: string) => void;
}

export default function CreateContractModal({ 
  open, 
  onOpenChange, 
  onSuccess 
}: CreateContractModalProps) {
  const { toast } = useToast();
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

  const { data: templates } = useQuery({
    queryKey: ["/api/templates"],
    retry: false,
  });

  const createContractMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/contracts", data);
      return response.json();
    },
    onSuccess: (contract) => {
      toast({
        title: "Success",
        description: "Contract created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
      onOpenChange(false);
      resetForm();
      onSuccess?.(contract.id);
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

  const resetForm = () => {
    setSelectedTemplate("");
    setContractData({
      title: "",
      description: "",
      counterparty: "",
      counterpartyEmail: "",
      contractValue: "",
      startDate: "",
      endDate: "",
      priority: "MEDIUM",
    });
  };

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

  const handleClose = () => {
    onOpenChange(false);
    resetForm();
  };

  // Default templates if none available
  const defaultTemplates = [
    { id: "service-agreement", name: "Service Agreement", category: "Commercial" },
    { id: "nda", name: "Non-Disclosure Agreement", category: "Legal" },
    { id: "employment", name: "Employment Contract", category: "HR" },
  ];

  const displayTemplates = templates && templates.length > 0 ? templates : defaultTemplates;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Contract</DialogTitle>
          <DialogDescription>
            Create a contract from a template or start from scratch.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Contract Type Selection */}
          <div>
            <Label className="text-base font-medium">Choose Contract Type</Label>
            <div className="grid grid-cols-2 gap-4 mt-3">
              <Button
                type="button"
                variant={!selectedTemplate ? "default" : "outline"}
                className="p-4 h-auto justify-start"
                onClick={() => setSelectedTemplate("")}
                data-testid="button-blank-contract"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-neutral/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-neutral" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium">Blank Contract</p>
                    <p className="text-sm text-muted-foreground">Start from scratch</p>
                  </div>
                </div>
              </Button>
              
              <Button
                type="button"
                variant={selectedTemplate ? "default" : "outline"}
                className="p-4 h-auto justify-start"
                onClick={() => setSelectedTemplate("template")}
                data-testid="button-from-template"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Layout className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium">From Template</p>
                    <p className="text-sm text-muted-foreground">Use pre-built templates</p>
                  </div>
                </div>
              </Button>
            </div>

            {selectedTemplate && (
              <div className="mt-4">
                <Label htmlFor="template">Select Template</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger data-testid="select-template">
                    <SelectValue placeholder="Choose a template" />
                  </SelectTrigger>
                  <SelectContent>
                    {displayTemplates.map((template: any) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name} - {template.category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Contract Details */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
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

            <div className="grid grid-cols-3 gap-4">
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

            <div className="grid grid-cols-2 gap-4">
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
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline"
              onClick={handleClose}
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
      </DialogContent>
    </Dialog>
  );
}
