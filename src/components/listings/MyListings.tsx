import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  ArrowLeft, 
  Plus, 
  Search,
  Edit3, 
  Trash2, 
  CheckCircle
} from 'lucide-react';

interface MyListingsProps {
  onNavigate: (page: string, data?: any) => void;
}

interface ListingData {
  id: string;
  description: string;
  amount: number;
  repayment_terms: {
    type: string;
    percent: number;
    duration_months: number;
  };
  status: 'PENDING_APPROVAL' | 'OPEN' | 'FUNDED' | 'CLOSED' | 'REJECTED';
  created_at: string;
}

export const MyListings: React.FC<MyListingsProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Mock data - in real app, this would come from the database
  const listings: ListingData[] = [
    {
      id: '1',
      description: 'AI-powered analytics platform for e-commerce businesses to understand customer behavior and optimize sales funnel',
      amount: 5000000,
      repayment_terms: {
        type: 'revenue-based',
        percent: 15,
        duration_months: 30
      },
      status: 'PENDING_APPROVAL',
      created_at: '2024-01-20T10:30:00Z'
    },
    {
      id: '2',
      description: 'Healthcare mobile app connecting patients with certified doctors for online consultations',
      amount: 3000000,
      repayment_terms: {
        type: 'fixed-monthly',
        percent: 12,
        duration_months: 24
      },
      status: 'OPEN',
      created_at: '2024-01-15T09:15:00Z'
    },
    {
      id: '3',
      description: 'E-commerce platform expansion to serve B2B clients with advanced features',
      amount: 7500000,
      repayment_terms: {
        type: 'interest-only',
        percent: 10,
        duration_months: 36
      },
      status: 'FUNDED',
      created_at: '2024-01-10T16:45:00Z'
    },
    {
      id: '4',
      description: 'Cryptocurrency trading platform with advanced security features',
      amount: 12000000,
      repayment_terms: {
        type: 'revenue-based',
        percent: 20,
        duration_months: 48
      },
      status: 'REJECTED',
      created_at: '2024-01-08T14:20:00Z'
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
      case 'PENDING_APPROVAL': return 'bg-yellow-100 text-yellow-800';
      case 'OPEN': return 'bg-green-100 text-green-800';
      case 'FUNDED': return 'bg-blue-100 text-blue-800';
      case 'CLOSED': return 'bg-gray-100 text-gray-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredListings = listings.filter(listing => 
    listing.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAction = async (action: string, listingId: string) => {
    if (action === 'edit') {
      // Navigate to edit page with listing ID
      onNavigate('edit-listing', { listingId });
      return;
    }

    setActionLoading(listingId);
    
    // Mock API call for other actions
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    let message = '';
    switch (action) {
      case 'delete': message = 'Listing deleted successfully'; break;
      default: message = 'Action completed successfully';
    }
    
    setSuccessMessage(message);
    setActionLoading(null);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">My Listings</h1>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={() => onNavigate('dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <Button onClick={() => onNavigate('create-listing')}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Listing
          </Button>
        </div>
      </div>

      {successMessage && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription className="text-green-700">{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search your listings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Listings */}
      <Card>
        <CardHeader>
          <CardTitle>Your Funding Requests</CardTitle>
          <CardDescription>Manage your active and past listings</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredListings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">No listings found.</p>
              <Button onClick={() => onNavigate('create-listing')}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Listing
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredListings.map(listing => (
                <div key={listing.id} className="border rounded-lg p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-gray-900 mb-3">{listing.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                        <div>
                          <span className="font-medium">Amount:</span> {formatCurrency(listing.amount)}
                        </div>
                        <div>
                          <span className="font-medium">Terms:</span> {listing.repayment_terms.percent}% for {listing.repayment_terms.duration_months} months
                        </div>
                        <div>
                          <span className="font-medium">Created:</span> {formatDate(listing.created_at)}
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Badge className={`${getStatusColor(listing.status)} border-0`}>
                          {listing.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleAction('edit', listing.id)}
                        disabled={actionLoading === listing.id}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleAction('delete', listing.id)}
                        disabled={actionLoading === listing.id}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Status Information */}
                  {listing.status === 'PENDING_APPROVAL' && (
                    <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200 mt-4">
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 bg-yellow-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-yellow-800">
                          Pending Admin Approval - Your listing is under review and will be visible to investors once approved.
                        </span>
                      </div>
                    </div>
                  )}

                  {listing.status === 'REJECTED' && (
                    <div className="bg-red-50 p-3 rounded-lg border border-red-200 mt-4">
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 bg-red-500 rounded-full"></div>
                        <span className="text-sm font-medium text-red-800">
                          Listing Rejected - This listing did not meet our approval criteria and is not visible to investors.
                        </span>
                      </div>
                    </div>
                  )}

                  {listing.status === 'OPEN' && (
                    <div className="bg-green-50 p-3 rounded-lg border border-green-200 mt-4">
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium text-green-800">
                          Live & Accepting Bids - Your listing is approved and visible to investors.
                        </span>
                      </div>
                    </div>
                  )}

                  {actionLoading === listing.id && (
                    <div className="mt-4 text-center">
                      <div className="inline-flex items-center space-x-2 text-sm text-gray-600">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span>Processing...</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};