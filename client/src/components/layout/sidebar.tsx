import { Link, useLocation } from "wouter";
import { File, Home, FileText, Layout, Workflow, PenTool, BarChart3, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const [location] = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home, current: location === '/' },
    { name: 'Contracts', href: '/contracts', icon: FileText, current: location.startsWith('/contracts'), badge: '24' },
    { name: 'Templates', href: '/templates', icon: Layout, current: location.startsWith('/templates') },
    { name: 'Workflows', href: '/workflows', icon: Workflow, current: location.startsWith('/workflows'), badge: '3', badgeColor: 'bg-accent' },
    { name: 'Signatures', href: '/signatures', icon: PenTool, current: location.startsWith('/signatures') },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, current: location.startsWith('/analytics') },
    { name: 'Team', href: '/team', icon: Users, current: location.startsWith('/team') },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <File className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-dark-slate" data-testid="text-app-name">ContractFlow</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.name} href={item.href}>
              <a
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors",
                  item.current
                    ? "bg-primary/10 text-primary"
                    : "text-neutral hover:bg-gray-50 hover:text-dark-slate"
                )}
                data-testid={`nav-link-${item.name.toLowerCase()}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
                {item.badge && (
                  <span 
                    className={cn(
                      "ml-auto text-white text-xs px-2 py-1 rounded-full",
                      item.badgeColor || "bg-primary"
                    )}
                    data-testid={`badge-${item.name.toLowerCase()}-count`}
                  >
                    {item.badge}
                  </span>
                )}
              </a>
            </Link>
          );
        })}
      </nav>

      {/* User Menu */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium" data-testid="text-user-initials">
              JD
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-dark-slate" data-testid="text-user-name">John Doe</p>
            <p className="text-xs text-neutral" data-testid="text-user-role">Legal Admin</p>
          </div>
          <button 
            className="text-neutral hover:text-dark-slate"
            onClick={() => window.location.href = "/api/logout"}
            data-testid="button-user-menu"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zM12 13a1 1 0 110-2 1 1 0 010 2zM12 20a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
