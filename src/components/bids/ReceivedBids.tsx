import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  ArrowLeft, 
  CheckCircle, 
  X, 
  Clock, 
  DollarSign, 
  Calendar
} from 'lucide-react';

interface ReceivedBidsProps {
  onNavigate: (page: string) => void;
}

// Database schema compliant interface
interface BidData {
  id: string;
  listing_id: string;
  investor_id: string;
  amount: number;
  interest_rate: number;
  terms: {
    duration_months: number;
    payment_type: string;
  };
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  created_at: string;
  // Additional data from joins (not stored in bids table)
  investor_name?: string; // from profiles table join
  listing_description?: string; // from listings table join
}

export const ReceivedBids: React.FC<ReceivedBidsProps> = ({ onNavigate }) => {
  const [selectedTab, setSelectedTab] = useState('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Mock data following exact database schema
  const bids: BidData[] = [
    {
      id: 'bid_001',
      listing_id: 'listing_001',
      investor_id: 'user_002',
      amount: 5000000,
      interest_rate: 12.0,
      terms: {
        duration_months: 30,
        payment_type: 'revenue-based'
      },
      status: 'PENDING',
      created_at: '2024-01-15T10:30:00Z',
      investor_name: 'Raj Ventures Capital',
      listing_description: 'AI-powered analytics platform'
    },
    {
      id: 'bid_002',
      listing_id: 'listing_001', 
      investor_id: 'user_003',
      amount: 4500000,
      interest_rate: 15.0,
      terms: {
        duration_months: 24,
        payment_type: 'fixed-monthly'
      },
      status: 'ACCEPTED',
      created_at: '2024-01-12T14:20:00Z',
      investor_name: 'Mumbai Angels Network',
      listing_description: 'AI-powered analytics platform'
    },
    {
      id: 'bid_003',
      listing_id: 'listing_002',
      investor_id: 'user_004',
      amount: 2000000,
      interest_rate: 10.0,
      terms: {
        duration_months: 36,
        payment_type: 'revenue-based'
      },
      status: 'REJECTED',
      created_at: '2024-01-10T09:15:00Z',
      investor_name: 'Digital Growth Fund',
      listing_description: 'Healthcare mobile app'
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'PENDING': return 'outline';
      case 'ACCEPTED': return 'default';
      case 'REJECTED': return 'destructive';
      default: return 'outline';
    }
  };

  const getBadgeIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock className="h-3 w-3 mr-1" />;
      case 'ACCEPTED': return <CheckCircle className="h-3 w-3 mr-1" />;
      case 'REJECTED': return <X className="h-3 w-3 mr-1" />;
      default: return null;
    }
  };

  const filteredBids = bids.filter(bid => {
    if (selectedTab === 'all') return true;
    if (selectedTab === 'pending') return bid.status === 'PENDING';
    if (selectedTab === 'accepted') return bid.status === 'ACCEPTED';
    if (selectedTab === 'rejected') return bid.status === 'REJECTED';
    return true;
  });

  const handleBidAction = async (bidId: string, action: 'accept' | 'reject') => {
    setActionLoading(bidId);
    
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setSuccessMessage(`Bid has been ${action}ed successfully!`);
    setActionLoading(null);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // Calculate stats
  const stats = {
    total: bids.length,
    pending: bids.filter(b => b.status === 'PENDING').length,
    accepted: bids.filter(b => b.status === 'ACCEPTED').length,
    rejected: bids.filter(b => b.status === 'REJECTED').length
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Received Bids</h1>
        <Button variant="outline" onClick={() => onNavigate('dashboard')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      {successMessage && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription className="text-green-700">{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Bids List */}
      <Card>
        <CardHeader>
          <CardTitle>Investment Proposals</CardTitle>
          <CardDescription>Review bids received on your funding listings</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({stats.pending})</TabsTrigger>
              <TabsTrigger value="accepted">Accepted ({stats.accepted})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({stats.rejected})</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {filteredBids.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">No bids found for this filter.</p>
                </div>
              ) : (
                filteredBids.map(bid => (
                  <Card key={bid.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-semibold">{bid.listing_description}</h3>
                            <Badge variant={getBadgeVariant(bid.status)}>
                              {getBadgeIcon(bid.status)}
                              {bid.status}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Investor:</span> {bid.investor_name}
                            </div>
                            <div>
                              <span className="font-medium">Interest Rate:</span> {bid.interest_rate}%
                            </div>
                            <div>
                              <span className="font-medium">Duration:</span> {bid.terms.duration_months} months
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Payment Type:</span> {bid.terms.payment_type}
                            </div>
                            <div>
                              <span className="font-medium">Submitted:</span> {formatDate(bid.created_at)}
                            </div>
                          </div>
                        </div>

                        <div className="text-right ml-6">
                          <p className="text-2xl font-bold text-green-600">{formatCurrency(bid.amount)}</p>
                        </div>
                      </div>

                      {/* Actions for pending bids */}
                      {bid.status === 'PENDING' && (
                        <div className="flex space-x-3 mt-4 pt-4 border-t">
                          <Button
                            onClick={() => handleBidAction(bid.id, 'accept')}
                            disabled={actionLoading === bid.id}
                            className="flex items-center space-x-2"
                          >
                            <CheckCircle className="h-4 w-4" />
                            <span>{actionLoading === bid.id ? 'Processing...' : 'Accept Bid'}</span>
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => handleBidAction(bid.id, 'reject')}
                            disabled={actionLoading === bid.id}
                            className="flex items-center space-x-2"
                          >
                            <X className="h-4 w-4" />
                            <span>Reject</span>
                          </Button>
                        </div>
                      )}

                      {/* Status messages */}
                      {bid.status === 'ACCEPTED' && (
                        <div className="bg-green-50 p-3 rounded-lg border border-green-200 mt-4">
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-sm font-medium text-green-800">
                              Bid accepted! Proceed with funding agreement.
                            </span>
                          </div>
                        </div>
                      )}

                      {bid.status === 'REJECTED' && (
                        <div className="bg-red-50 p-3 rounded-lg border border-red-200 mt-4">
                          <div className="flex items-center space-x-2">
                            <X className="h-4 w-4 text-red-600" />
                            <span className="text-sm font-medium text-red-800">
                              Bid rejected.
                            </span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};