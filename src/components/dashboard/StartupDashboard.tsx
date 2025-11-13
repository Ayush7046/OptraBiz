import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  FileText, 
  Plus, 
  TrendingUp,
  Eye
} from 'lucide-react';

interface StartupDashboardProps {
  onNavigate: (page: string) => void;
}

export const StartupDashboard: React.FC<StartupDashboardProps> = ({ onNavigate }) => {
  const { user, getUserProfile } = useAuth();
  const profile = user ? getUserProfile(user.id) : null;

  // Mock data - in real app, this would come from the database
  const userListings = [
    {
      id: '1',
      description: 'AI-powered analytics platform for e-commerce businesses',
      amount: 5000000,
      status: 'OPEN',
      created_at: '2024-01-15T10:30:00Z',
      bids_count: 3
    },
    {
      id: '2', 
      description: 'Healthcare mobile app connecting patients with doctors',
      amount: 3000000,
      status: 'FUNDED',
      created_at: '2024-01-10T09:15:00Z',
      bids_count: 7
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-green-100 text-green-800';
      case 'FUNDED': return 'bg-blue-100 text-blue-800';
      case 'CLOSED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {profile?.name}</h1>
          <p className="text-gray-600">{profile?.description}</p>
        </div>
        <Button onClick={() => onNavigate('create-listing')}>
          <Plus className="h-4 w-4 mr-2" />
          Create Listing
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('create-listing')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Plus className="h-5 w-5 text-blue-600" />
              <span>Create New Listing</span>
            </CardTitle>
            <CardDescription>Start a new funding request</CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('my-listings')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-green-600" />
              <span>My Listings</span>
            </CardTitle>
            <CardDescription>Manage your funding requests</CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('received-bids')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <span>Received Bids</span>
            </CardTitle>
            <CardDescription>Review investor proposals</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Listings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Your Recent Listings</CardTitle>
            <Button variant="outline" onClick={() => onNavigate('my-listings')}>
              <Eye className="h-4 w-4 mr-2" />
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {userListings.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">You haven't created any listings yet.</p>
              <Button onClick={() => onNavigate('create-listing')}>
                Create Your First Listing
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {userListings.map(listing => (
                <div key={listing.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">{listing.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>Amount: {formatCurrency(listing.amount)}</span>
                        <span>Created: {formatDate(listing.created_at)}</span>
                        <span>Bids: {listing.bids_count}</span>
                      </div>
                    </div>
                    <Badge className={`${getStatusColor(listing.status)} border-0 ml-4`}>
                      {listing.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};