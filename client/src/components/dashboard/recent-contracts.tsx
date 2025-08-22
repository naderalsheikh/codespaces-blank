import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Edit, MoreHorizontal, Calendar, DollarSign, User } from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";

interface Contract {
  id: string;
  title: string;
  description?: string;
  status: string;
  contractValue?: string;
  counterparty?: string;
  createdAt: string;
}

interface RecentContractsProps {
  contracts: Contract[];
  isLoading?: boolean;
}

export default function RecentContracts({ contracts, isLoading }: RecentContractsProps) {
  const [, setLocation] = useLocation();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      case 'IN_REVIEW': return 'bg-blue-100 text-blue-800';
      case 'PENDING_APPROVAL': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'SIGNED': return 'bg-purple-100 text-purple-800';
      case 'ACTIVE': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewContract = (contractId: string) => {
    setLocation(`/contracts/${contractId}`);
  };

  const handleEditContract = (contractId: string) => {
    setLocation(`/contracts/${contractId}/edit`);
  };

  const handleViewAll = () => {
    setLocation("/contracts");
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Contracts</CardTitle>
            <Skeleton className="h-6 w-16" />
          </div>
        </CardHeader>
        <div className="divide-y divide-gray-200">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-6 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                  <div className="flex items-center space-x-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Contracts</CardTitle>
          <Button 
            variant="ghost" 
            onClick={handleViewAll}
            className="text-primary hover:text-primary/80"
            data-testid="button-view-all-contracts"
          >
            View All
          </Button>
        </div>
      </CardHeader>
      
      {contracts && contracts.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {contracts.slice(0, 3).map((contract) => (
            <div key={contract.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 
                      className="font-medium text-dark-slate hover:text-primary cursor-pointer"
                      onClick={() => handleViewContract(contract.id)}
                      data-testid={`text-contract-title-${contract.id}`}
                    >
                      {contract.title}
                    </h4>
                    <Badge 
                      className={getStatusColor(contract.status)}
                      data-testid={`badge-contract-status-${contract.id}`}
                    >
                      {contract.status?.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-neutral">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span data-testid={`text-created-date-${contract.id}`}>
                        Created {format(new Date(contract.createdAt), 'MMM dd, yyyy')}
                      </span>
                    </div>
                    {contract.contractValue && (
                      <div className="flex items-center space-x-1">
                        <DollarSign className="w-4 h-4" />
                        <span data-testid={`text-contract-value-${contract.id}`}>
                          Value: ${parseFloat(contract.contractValue).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {contract.counterparty && (
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span data-testid={`text-counterparty-${contract.id}`}>
                          {contract.counterparty}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleViewContract(contract.id)}
                    data-testid={`button-view-contract-${contract.id}`}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEditContract(contract.id)}
                    data-testid={`button-edit-contract-${contract.id}`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    data-testid={`button-menu-contract-${contract.id}`}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-dark-slate mb-2">No Contracts Yet</h3>
          <p className="text-neutral mb-4">
            Create your first contract to get started with contract management.
          </p>
          <Button 
            onClick={() => setLocation("/contracts/create")}
            className="bg-primary hover:bg-primary/90"
            data-testid="button-create-first-contract"
          >
            Create Contract
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
