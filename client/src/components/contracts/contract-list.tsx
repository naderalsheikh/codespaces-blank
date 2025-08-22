import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Eye, 
  Edit, 
  MoreHorizontal, 
  Calendar, 
  DollarSign, 
  User,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface Contract {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  contractValue?: string;
  startDate?: string;
  endDate?: string;
  counterparty?: string;
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ContractListProps {
  contracts: Contract[];
  isLoading: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
}

export default function ContractList({ 
  contracts, 
  isLoading, 
  pagination,
  onPageChange 
}: ContractListProps) {
  const [, setLocation] = useLocation();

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

  const handleViewContract = (contractId: string) => {
    setLocation(`/contracts/${contractId}`);
  };

  const handleEditContract = (contractId: string) => {
    setLocation(`/contracts/${contractId}/edit`);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <Skeleton className="h-4 w-64" />
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                  <div className="flex items-center space-x-6 text-sm">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!contracts || contracts.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-dark-slate mb-2">No Contracts Found</h3>
          <p className="text-neutral mb-6">
            No contracts match your current filters. Try adjusting your search criteria.
          </p>
          <Button 
            onClick={() => setLocation("/contracts/create")}
            className="bg-primary hover:bg-primary/90"
            data-testid="button-create-first-contract"
          >
            Create Your First Contract
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Contract List */}
      <div className="space-y-4">
        {contracts.map((contract) => (
          <Card key={contract.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 
                      className="font-semibold text-dark-slate hover:text-primary cursor-pointer"
                      onClick={() => handleViewContract(contract.id)}
                      data-testid={`text-contract-title-${contract.id}`}
                    >
                      {contract.title}
                    </h3>
                    <Badge 
                      className={getStatusColor(contract.status)}
                      data-testid={`badge-status-${contract.id}`}
                    >
                      {contract.status?.replace('_', ' ')}
                    </Badge>
                    <Badge 
                      className={getPriorityColor(contract.priority)}
                      data-testid={`badge-priority-${contract.id}`}
                    >
                      {contract.priority}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center space-x-6 text-sm text-neutral">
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
                          ${parseFloat(contract.contractValue).toLocaleString()}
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
                  
                  {contract.description && (
                    <p className="text-sm text-neutral mt-2 line-clamp-2" data-testid={`text-description-${contract.id}`}>
                      {contract.description}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleViewContract(contract.id)}
                    data-testid={`button-view-${contract.id}`}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleEditContract(contract.id)}
                    data-testid={`button-edit-${contract.id}`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    data-testid={`button-menu-${contract.id}`}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-neutral" data-testid="text-pagination-info">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
            {pagination.total} contracts
          </p>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(pagination.page - 1)}
              disabled={pagination.page <= 1}
              data-testid="button-prev-page"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            
            <div className="flex items-center space-x-1">
              {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                const pageNumber = i + 1;
                const isCurrentPage = pageNumber === pagination.page;
                
                return (
                  <Button
                    key={pageNumber}
                    variant={isCurrentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => onPageChange?.(pageNumber)}
                    className={cn(
                      "w-8 h-8 p-0",
                      isCurrentPage && "bg-primary text-white"
                    )}
                    data-testid={`button-page-${pageNumber}`}
                  >
                    {pageNumber}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              data-testid="button-next-page"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
