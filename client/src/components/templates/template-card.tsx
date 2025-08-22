import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Layout, Eye, Edit, Copy, MoreHorizontal } from "lucide-react";
import { useLocation } from "wouter";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  tags?: string[];
  isDefault?: boolean;
}

interface TemplateCardProps {
  template: Template;
}

export default function TemplateCard({ template }: TemplateCardProps) {
  const [, setLocation] = useLocation();

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'commercial': return 'bg-blue-100 text-blue-800';
      case 'legal': return 'bg-purple-100 text-purple-800';
      case 'hr': return 'bg-green-100 text-green-800';
      case 'procurement': return 'bg-orange-100 text-orange-800';
      case 'strategic': return 'bg-indigo-100 text-indigo-800';
      case 'ip': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleUseTemplate = () => {
    setLocation(`/contracts/create?template=${template.id}`);
  };

  const handleViewTemplate = () => {
    setLocation(`/templates/${template.id}`);
  };

  const handleEditTemplate = () => {
    setLocation(`/templates/${template.id}/edit`);
  };

  return (
    <Card className="hover:shadow-lg transition-shadow group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Layout className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle 
                  className="text-lg hover:text-primary cursor-pointer"
                  onClick={handleViewTemplate}
                  data-testid={`text-template-name-${template.id}`}
                >
                  {template.name}
                </CardTitle>
                {template.isDefault && (
                  <span className="text-xs text-primary font-medium">Default Template</span>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Badge 
                className={getCategoryColor(template.category)}
                data-testid={`badge-category-${template.id}`}
              >
                {template.category}
              </Badge>
              {template.tags && template.tags.slice(0, 2).map((tag) => (
                <Badge 
                  key={tag} 
                  variant="outline" 
                  className="text-xs"
                  data-testid={`badge-tag-${template.id}-${tag}`}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              data-testid={`button-template-menu-${template.id}`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <CardDescription 
          className="text-sm text-neutral mb-4 line-clamp-3"
          data-testid={`text-template-description-${template.id}`}
        >
          {template.description}
        </CardDescription>
        
        <div className="flex items-center space-x-2">
          <Button
            onClick={handleUseTemplate}
            className="flex-1 bg-primary hover:bg-primary/90"
            data-testid={`button-use-template-${template.id}`}
          >
            <Copy className="w-4 h-4 mr-2" />
            Use Template
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            onClick={handleViewTemplate}
            data-testid={`button-view-template-${template.id}`}
          >
            <Eye className="w-4 h-4" />
          </Button>
          
          {!template.isDefault && (
            <Button
              variant="outline"
              size="icon"
              onClick={handleEditTemplate}
              data-testid={`button-edit-template-${template.id}`}
            >
              <Edit className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
