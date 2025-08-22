import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";
import TemplateCard from "@/components/templates/template-card";
import { Button } from "@/components/ui/button";
import { Plus, Layout } from "lucide-react";

export default function Templates() {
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

  const { data: templates, isLoading, error } = useQuery({
    queryKey: ["/api/templates"],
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

  // Default templates if no templates are available
  const defaultTemplates = [
    {
      id: "service-agreement",
      name: "Service Agreement",
      description: "Standard service agreement template with payment terms and deliverables",
      category: "Commercial",
      tags: ["services", "commercial", "standard"],
      isDefault: true
    },
    {
      id: "nda",
      name: "Non-Disclosure Agreement", 
      description: "Mutual NDA template for confidential information protection",
      category: "Legal",
      tags: ["confidentiality", "legal", "mutual"],
      isDefault: true
    },
    {
      id: "employment",
      name: "Employment Contract",
      description: "Full-time employment contract template with benefits and terms",
      category: "HR",
      tags: ["employment", "hr", "full-time"],
      isDefault: true
    },
    {
      id: "vendor-agreement",
      name: "Vendor Agreement",
      description: "Comprehensive vendor agreement template for supplier relationships",
      category: "Procurement", 
      tags: ["vendor", "procurement", "supplier"],
      isDefault: true
    },
    {
      id: "partnership",
      name: "Partnership Agreement",
      description: "Strategic partnership agreement template for business collaborations",
      category: "Strategic",
      tags: ["partnership", "strategic", "collaboration"],
      isDefault: true
    },
    {
      id: "licensing",
      name: "License Agreement",
      description: "Software and IP licensing agreement template",
      category: "IP",
      tags: ["licensing", "ip", "software"],
      isDefault: true
    }
  ];

  const displayTemplates = templates && templates.length > 0 ? templates : defaultTemplates;

  return (
    <div className="flex h-screen overflow-hidden bg-light-grey">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <Topbar 
          title="Templates"
          description="Browse and manage contract templates for quick contract creation."
          actions={
            <Button className="bg-primary text-white hover:bg-primary/90" data-testid="button-create-template">
              <Plus className="w-4 h-4 mr-2" />
              New Template
            </Button>
          }
        />
        
        <div className="flex-1 overflow-auto p-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="flex space-x-2">
                    <div className="h-6 w-16 bg-gray-200 rounded"></div>
                    <div className="h-6 w-12 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : displayTemplates && displayTemplates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayTemplates.map((template: any) => (
                <TemplateCard key={template.id} template={template} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Layout className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-dark-slate mb-2">No Templates Found</h3>
              <p className="text-neutral mb-6 max-w-md mx-auto">
                Start by creating your first contract template to streamline contract creation.
              </p>
              <Button className="bg-primary text-white hover:bg-primary/90" data-testid="button-create-first-template">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Template
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
