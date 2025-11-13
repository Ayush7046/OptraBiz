import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Search, 
  FileText, 
  TrendingUp,
  Eye
} from 'lucide-react';

interface InvestorDashboardProps {
  onNavigate: (page: string) => void;
}

export const InvestorDashboard: React.FC<InvestorDashboardProps> = ({ onNavigate }) => {
  const { user, getUserProfile } = useAuth();
  const profile = user ? getUserProfile(user.id) : null;

  // Mock data - in real app, this would come from the database
  const recentListings = [
    {
      id: '1',
      description: 'AI-powered analytics platform for e-commerce businesses',
      amount: 5000000,
      status: 'OPEN',
      created_at: '2024-01-15T10:30:00Z',
      startup_name: 'TechFlow Systems'
    },
    {
      id: '2',
      description: 'Healthcare mobile app connecting patients with doctors',
      amount: 3000000,
      status: 'OPEN',
      created_at: '2024-01-12T14:20:00Z',
      startup_name: 'MedConnect Solutions'
    }
  ];

  const myBids = [
    {
      id: 'bid1',
      listing_id: '1',
      amount: 4500000,
      interest_rate: 12,
      status: 'PENDING',
      created_at: '2024-01-16T09:30:00Z',
      listing_description: 'AI-powered analytics platform for e-commerce businesses'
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
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'ACCEPTED': return 'bg-blue-100 text-blue-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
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
        <Button onClick={() => onNavigate('browse-listings')}>
          <Search className="h-4 w-4 mr-2" />
          Browse Listings
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('browse-listings')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Search className="h-5 w-5 text-blue-600" />
              <span>Browse Listings</span>
            </CardTitle>
            <CardDescription>Find investment opportunities</CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('my-bids')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span>My Bids</span>
            </CardTitle>
            <CardDescription>Track your investment proposals</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Listings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Funding Opportunities</CardTitle>
            <Button variant="outline" onClick={() => onNavigate('browse-listings')}>
              <Eye className="h-4 w-4 mr-2" />
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentListings.map(listing => (
              <div key={listing.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 mb-2">{listing.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>By: {listing.startup_name}</span>
                      <span>Amount: {formatCurrency(listing.amount)}</span>
                      <span>Posted: {formatDate(listing.created_at)}</span>
                    </div>
                  </div>
                  <Badge className={`${getStatusColor(listing.status)} border-0 ml-4`}>
                    {listing.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* My Recent Bids */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Your Recent Bids</CardTitle>
            <Button variant="outline" onClick={() => onNavigate('my-bids')}>
              <Eye className="h-4 w-4 mr-2" />
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {myBids.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">You haven't submitted any bids yet.</p>
              <Button onClick={() => onNavigate('browse-listings')}>
                Browse Investment Opportunities
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {myBids.map(bid => (
                <div key={bid.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">{bid.listing_description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>Bid: {formatCurrency(bid.amount)}</span>
                        <span>Rate: {bid.interest_rate}%</span>
                        <span>Submitted: {formatDate(bid.created_at)}</span>
                      </div>
                    </div>
                    <Badge className={`${getStatusColor(bid.status)} border-0 ml-4`}>
                      {bid.status}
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