import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Home, 
  FileText, 
  TrendingUp, 
  Users, 
  Settings,
  DollarSign,
  BarChart3,
  LogOut,
  User,
  Plus,
  Search
} from 'lucide-react';

interface NavBarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const NavBar: React.FC<NavBarProps> = ({ currentPage, onNavigate }) => {
  const { user, getUserProfile, logout } = useAuth();
  const profile = user ? getUserProfile(user.id) : null;

  const getNavigationItems = () => {
    if (user?.role === 'STARTUP') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'create-listing', label: 'Create Listing', icon: Plus },
        { id: 'my-listings', label: 'My Listings', icon: FileText },
        { id: 'received-bids', label: 'Received Bids', icon: TrendingUp },
      ];
    }

    if (user?.role === 'INVESTOR') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'browse-listings', label: 'Browse Listings', icon: Search },
        { id: 'my-bids', label: 'My Bids', icon: DollarSign }
      ];
    }

    if (user?.role === 'ADMIN') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'manage-users', label: 'Manage Users', icon: Users },
        { id: 'manage-listings', label: 'Manage Listings', icon: FileText }
      ];
    }

    return [{ id: 'dashboard', label: 'Dashboard', icon: Home }];
  };

  const navigationItems = getNavigationItems();

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Logo and Navigation */}
          <div className="flex items-center space-x-8">
            {/* Logo */}
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-blue-600">OptraBidz</h1>
            </div>

            {/* Navigation Items */}
            <div className="hidden md:flex space-x-1">
              {navigationItems.map(item => {
                const IconComponent = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={currentPage === item.id ? "default" : "ghost"}
                    onClick={() => onNavigate(item.id)}
                    className="flex items-center space-x-2 px-3 py-2"
                  >
                    <IconComponent className="h-4 w-4" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Right side - User Info and Logout */}
          <div className="flex items-center space-x-4">
            {/* User Info */}
            <div className="hidden sm:flex items-center space-x-3">
              <div className="flex items-center space-x-2 text-sm text-gray-700">
                <User className="h-4 w-4" />
                <span className="font-medium">{profile?.name || 'User'}</span>
              </div>
              <Badge variant="secondary" className="text-xs">
                {user?.role}
              </Badge>
            </div>

            {/* Profile Settings */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('profile')}
              className="flex items-center space-x-2"
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Profile</span>
            </Button>

            {/* Logout Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <div className="md:hidden border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navigationItems.map(item => {
              const IconComponent = item.icon;
              return (
                <Button
                  key={item.id}
                  variant={currentPage === item.id ? "default" : "ghost"}
                  onClick={() => onNavigate(item.id)}
                  className="w-full justify-start space-x-2"
                >
                  <IconComponent className="h-4 w-4" />
                  <span>{item.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};