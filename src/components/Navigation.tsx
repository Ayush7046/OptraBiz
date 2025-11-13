import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { 
  Home, 
  FileText, 
  TrendingUp, 
  Users, 
  Settings,
  DollarSign,
  BarChart3
} from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentPage, onNavigate }) => {
  const { user } = useAuth();

  const getNavigationItems = () => {
    const baseItems = [
      { id: 'dashboard', label: 'Dashboard', icon: Home }
    ];

    if (user?.role === 'STARTUP') {
      return [
        ...baseItems,
        { id: 'my-listings', label: 'My Listings', icon: FileText },
        { id: 'received-bids', label: 'Received Bids', icon: TrendingUp },
        { id: 'profile', label: 'Profile', icon: Settings }
      ];
    }

    if (user?.role === 'INVESTOR') {
      return [
        ...baseItems,
        { id: 'browse-listings', label: 'Browse Listings', icon: FileText },
        { id: 'my-bids', label: 'My Bids', icon: DollarSign },
        { id: 'portfolio', label: 'Portfolio', icon: BarChart3 },
        { id: 'profile', label: 'Profile', icon: Settings }
      ];
    }

    if (user?.role === 'ADMIN') {
      return [
        ...baseItems,
        { id: 'manage-users', label: 'Manage Users', icon: Users },
        { id: 'manage-listings', label: 'Manage Listings', icon: FileText },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 }
      ];
    }

    return baseItems;
  };

  const navigationItems = getNavigationItems();

  return (
    <nav className="bg-gray-50 border-r border-gray-200 w-64 min-h-screen p-4">
      <div className="space-y-2">
        {navigationItems.map(item => {
          const IconComponent = item.icon;
          return (
            <Button
              key={item.id}
              variant={currentPage === item.id ? "default" : "ghost"}
              className="w-full justify-start space-x-3"
              onClick={() => onNavigate(item.id)}
            >
              <IconComponent className="h-4 w-4" />
              <span>{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
};