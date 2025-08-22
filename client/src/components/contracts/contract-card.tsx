import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Calendar, DollarSign, User, Eye, Edit, MoreHorizontal } from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";

interface Contract {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  contractValue?: string;
  counterparty?: string;
  createdAt: string;
}

interface ContractCardProps {
  contract: Contract;
}

export default function ContractCard({ contract }: ContractCardProps) {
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

  const handleView = () => {
    setLocation(`/contracts/${contract.id}`);
  };

  const handleEdit = () => {
    setLocation(`/contracts/${contract.id}/edit`);
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 
              className="font-semibold text-dark-slate hover:text-primary cursor-pointer mb-2"
              onClick={handleView}
              data-testid={`text-contract-title-${contract.id}`}
            >
              {contract.title}
            </h3>
            <div className="flex items-center space-x-2">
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
          </div>
          
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleView}
              data-testid={`button-view-${contract.id}`}
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleEdit}
              data-testid={`button-edit-${contract.id}`}
            >
              <Edit className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              data-testid={`button-menu-${contract.id}`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {contract.description && (
          <p className="text-sm text-neutral mb-4 line-clamp-2" data-testid={`text-description-${contract.id}`}>
            {contract.description}
          </p>
        )}
        
        <div className="space-y-2 text-sm text-neutral">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span data-testid={`text-created-date-${contract.id}`}>
              Created {format(new Date(contract.createdAt), 'MMM dd, yyyy')}
            </span>
          </div>
          
          {contract.contractValue && (
            <div className="flex items-center space-x-2">
              <DollarSign className="w-4 h-4" />
              <span data-testid={`text-contract-value-${contract.id}`}>
                ${parseFloat(contract.contractValue).toLocaleString()}
              </span>
            </div>
          )}
          
          {contract.counterparty && (
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span data-testid={`text-counterparty-${contract.id}`}>
                {contract.counterparty}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
