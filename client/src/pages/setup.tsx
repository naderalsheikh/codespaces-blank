import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Building, Users, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Setup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [organizationName, setOrganizationName] = useState("");

  const createOrganizationMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await apiRequest("POST", "/api/organizations", { name });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Organization created!",
        description: "Your organization has been set up successfully.",
      });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create organization",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizationName.trim()) {
      toast({
        title: "Error",
        description: "Please enter an organization name",
        variant: "destructive",
      });
      return;
    }
    createOrganizationMutation.mutate(organizationName.trim());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Building className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Welcome to Contract Manager!</CardTitle>
          <CardDescription className="text-lg">
            Let's set up your organization to get started
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <h3 className="font-semibold">Account Ready</h3>
              <p className="text-sm text-muted-foreground">Your account is set up</p>
            </div>
            <div className="p-4">
              <Building className="w-8 h-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold">Organization Setup</h3>
              <p className="text-sm text-muted-foreground">Create your workspace</p>
            </div>
            <div className="p-4">
              <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <h3 className="font-semibold">Team Ready</h3>
              <p className="text-sm text-muted-foreground">Invite team members later</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organizationName">Organization Name</Label>
              <Input
                id="organizationName"
                type="text"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="Enter your company or organization name"
                className="text-lg p-3"
                data-testid="input-organization-name"
              />
              <p className="text-sm text-muted-foreground">
                This will be used to identify your workspace and contracts
              </p>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={createOrganizationMutation.isPending}
              data-testid="button-create-organization"
            >
              {createOrganizationMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Creating Organization...
                </>
              ) : (
                "Create Organization & Continue"
              )}
            </Button>
          </form>

          {user && (
            <div className="text-center text-sm text-muted-foreground">
              Signed in as <span className="font-medium">{user.email}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}