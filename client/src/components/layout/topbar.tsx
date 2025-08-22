import { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, Search, Plus } from "lucide-react";
import type { User } from "@shared/schema";

interface TopbarProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export default function Topbar({ title, description, actions }: TopbarProps) {
  const { user } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-dark-slate" data-testid="text-page-title">{title}</h2>
          {description && (
            <p className="text-neutral" data-testid="text-page-description">
              {description.includes('Welcome back') && (user as User)?.firstName
                ? `Welcome back, ${(user as User).firstName}. ${description.split('. ')[1] || ''}`
                : description
              }
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-neutral" />
            </div>
            <Input
              type="text"
              placeholder="Search contracts..."
              className="pl-10 pr-4 py-2 w-80 focus:ring-2 focus:ring-primary focus:border-transparent"
              data-testid="input-global-search"
            />
          </div>
          
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" data-testid="badge-notification-count">
              4
            </span>
          </Button>

          {/* Actions */}
          {actions}
        </div>
      </div>
    </header>
  );
}
