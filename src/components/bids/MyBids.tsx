import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  ArrowLeft, 
  Search, 
  Clock, 
  CheckCircle, 
  X,
  Calendar,
  Building
} from 'lucide-react';

interface MyBidsProps {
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
    additional_terms: string;
  };
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  created_at: string;
  // Additional data from joins
  listing_description?: string;
  startup_name?: string;
}

export const MyBids: React.FC<MyBidsProps> = ({ onNavigate }) => {
  const [selectedTab, setSelectedTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Mock data following database schema
  const bids: BidData[] = [
    {
      id: 'bid001',
      listing_id: 'list001', 
      investor_id: 'user002',
      amount: 5000000,
      interest_rate: 12.0,
      terms: {
        duration_months: 30,
        payment_type: 'revenue-based',
        additional_terms: 'Cap at 1.5x principal'
      },
      status: 'PENDING',
      created_at: '2024-01-15T10:30:00Z',
      listing_description: 'AI-Powered Analytics Platform',
      startup_name: 'DataFlow Systems Pvt Ltd'
    },
    {
      id: 'bid002',
      listing_id: 'list002',
      investor_id: 'user002', 
      amount: 2000000,
      interest_rate: 10.0,
      terms: {
        duration_months: 36,
        payment_type: 'revenue-based',
        additional_terms: ''
      },
      status: 'ACCEPTED',
      created_at: '2024-01-12T09:15:00Z',
      listing_description: 'Healthcare Mobile App',
      startup_name: 'MedConnect Solutions'
    },
    {
      id: 'bid003',
      listing_id: 'list003',
      investor_id: 'user002',
      amount: 3500000,
      interest_rate: 15.0,
      terms: {
        duration_months: 24,
        payment_type: 'fixed-monthly',
        additional_terms: 'Monthly payments required'
      },
      status: 'REJECTED',
      created_at: '2024-01-10T14:20:00Z',
      listing_description: 'E-commerce Platform Expansion',
      startup_name: 'ShopTech Solutions'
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
    const matchesSearch = bid.listing_description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bid.startup_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || bid.status === statusFilter;
    
    const matchesTab = selectedTab === 'all' ||
      (selectedTab === 'pending' && bid.status === 'PENDING') ||
      (selectedTab === 'accepted' && bid.status === 'ACCEPTED') ||
      (selectedTab === 'rejected' && bid.status === 'REJECTED');

    return matchesSearch && matchesStatus && matchesTab;
  });

  // Calculate summary stats
  const stats = {
    total: bids.length,
    pending: bids.filter(b => b.status === 'PENDING').length,
    accepted: bids.filter(b => b.status === 'ACCEPTED').length,
    rejected: bids.filter(b => b.status === 'REJECTED').length
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">My Bids</h1>
        <Button variant="outline" onClick={() => onNavigate('dashboard')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search bids..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="ACCEPTED">Accepted</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bids List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Investment Bids</CardTitle>
          <CardDescription>Track your submitted investment proposals</CardDescription>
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
                  <p className="text-gray-600 mb-4">No bids found.</p>
                  <Button onClick={() => onNavigate('browse-listings')}>
                    Browse Investment Opportunities
                  </Button>
                </div>
              ) : (
                filteredBids.map(bid => (
                  <Card key={bid.id} className="border-l-4 border-l-green-500">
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
                            <div className="flex items-center space-x-1">
                              <Building className="h-4 w-4" />
                              <span>{bid.startup_name}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>Submitted {formatDate(bid.created_at)}</span>
                            </div>
                            <div>
                              <span className="font-medium">Payment:</span> {bid.terms.payment_type}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Interest Rate:</span>
                              <span className="ml-2 font-medium">{bid.interest_rate}%</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Duration:</span>
                              <span className="ml-2 font-medium">{bid.terms.duration_months} months</span>
                            </div>
                            {bid.terms.additional_terms && (
                              <div>
                                <span className="text-gray-600">Terms:</span>
                                <span className="ml-2 font-medium">{bid.terms.additional_terms}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-right ml-6">
                          <p className="text-2xl font-bold text-green-600">{formatCurrency(bid.amount)}</p>
                        </div>
                      </div>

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
                              Bid was not accepted.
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