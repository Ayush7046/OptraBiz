import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ArrowLeft, Search, Filter, DollarSign, Calendar, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { SubmitBid } from '../bids/SubmitBid';

interface BrowseListingsProps {
  onNavigate: (page: string) => void;
}

// Database schema compliant interface
interface ListingData {
  id: string;
  description: string;
  amount: number;
  repayment_terms: {
    type: string;
    percent: number;
    duration_months: number;
  };
  status: 'OPEN' | 'FUNDED' | 'CLOSED';
  created_at: string;
  // Additional data from joins
  startup_name?: string; // from profiles table join
}

export const BrowseListings: React.FC<BrowseListingsProps> = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [amountFilter, setAmountFilter] = useState('all');
  const [selectedListing, setSelectedListing] = useState<ListingData | null>(null);
  const [isBidOpen, setIsBidOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Mock data following exact database schema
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
      status: 'OPEN',
      created_at: '2024-01-15T10:30:00Z',
      startup_name: 'DataFlow Systems'
    },
    {
      id: '2',
      description: 'Green energy solar panel installation business expansion to serve commercial clients across Maharashtra',
      amount: 8000000,
      repayment_terms: {
        type: 'fixed-monthly',
        percent: 12,
        duration_months: 60
      },
      status: 'OPEN',
      created_at: '2024-01-12T14:20:00Z',
      startup_name: 'SolarTech Innovations'
    },
    {
      id: '3',
      description: 'Healthcare telemedicine mobile app connecting patients with certified doctors for online consultations',
      amount: 3000000,
      repayment_terms: {
        type: 'revenue-based',
        percent: 18,
        duration_months: 24
      },
      status: 'OPEN',
      created_at: '2024-01-10T09:15:00Z',
      startup_name: 'MedConnect Solutions'
    },
    {
      id: '4',
      description: 'E-commerce fulfillment center to serve growing demand in Pune region with strategic highway location',
      amount: 12000000,
      repayment_terms: {
        type: 'interest-only',
        percent: 10,
        duration_months: 84
      },
      status: 'OPEN',
      created_at: '2024-01-08T16:45:00Z',
      startup_name: 'LogiFlow Warehousing'
    },
    {
      id: '5',
      description: 'Interactive online learning platform for K-12 students with gamified content and adaptive algorithms',
      amount: 4500000,
      repayment_terms: {
        type: 'revenue-based',
        percent: 20,
        duration_months: 24
      },
      status: 'OPEN',
      created_at: '2024-01-05T11:30:00Z',
      startup_name: 'EduNova Technologies'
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

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.startup_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAmount = !amountFilter || amountFilter === 'all' ||
      (amountFilter === 'low' && listing.amount <= 5000000) ||
      (amountFilter === 'medium' && listing.amount > 5000000 && listing.amount <= 10000000) ||
      (amountFilter === 'high' && listing.amount > 10000000);

    const isApproved = listing.status === 'OPEN'; // Only show approved listings to investors

    return matchesSearch && matchesAmount && isApproved;
  });

  const handleSubmitBid = (listing: ListingData) => {
    setSelectedListing(listing);
    setIsBidOpen(true);
  };

  const handleBidSubmit = async (bidData: any) => {
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setSuccessMessage(`Bid submitted successfully!`);
    setIsBidOpen(false);
    setSelectedListing(null);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleCloseBid = () => {
    setIsBidOpen(false);
    setSelectedListing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Browse Funding Opportunities</h1>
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

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filter Listings</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search listings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Funding Amount</label>
              <Select value={amountFilter} onValueChange={setAmountFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All amounts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Amounts</SelectItem>
                  <SelectItem value="low">Under ₹50 Lakhs</SelectItem>
                  <SelectItem value="medium">₹50L - ₹1 Crore</SelectItem>
                  <SelectItem value="high">Above ₹1 Crore</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setAmountFilter('all');
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Showing {filteredListings.length} of {listings.length} open listings</span>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredListings.map(listing => (
          <Card key={listing.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <CardTitle className="text-lg">Funding Request</CardTitle>
                  <div className="text-sm text-gray-600">
                    <span>{listing.startup_name}</span>
                  </div>
                </div>
                <Badge className={`${getStatusColor(listing.status)} border-0`}>
                  {listing.status}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <CardDescription className="line-clamp-3">
                {listing.description}
              </CardDescription>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Funding Amount:</span>
                  <span className="text-lg font-bold text-green-600">{formatCurrency(listing.amount)}</span>
                </div>

                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Repayment Type:</span>
                    <span className="font-medium">{listing.repayment_terms.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Interest/Revenue:</span>
                    <span className="font-medium">{listing.repayment_terms.percent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Duration:</span>
                    <span className="font-medium">{listing.repayment_terms.duration_months} months</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <Calendar className="h-3 w-3" />
                    <span>Posted {formatDate(listing.created_at)}</span>
                  </div>
                  <Button size="sm" onClick={() => handleSubmitBid(listing)}>
                    <DollarSign className="h-4 w-4 mr-2" />
                    Submit Bid
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredListings.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="space-y-4">
              <div className="text-gray-400">
                <Search className="h-12 w-12 mx-auto mb-4" />
              </div>
              <h3 className="text-lg font-medium">No listings found</h3>
              <p className="text-gray-600">
                Try adjusting your filters to find more opportunities.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit Bid Modal */}
      <SubmitBid
        listing={selectedListing}
        isOpen={isBidOpen}
        onClose={handleCloseBid}
        onSubmit={handleBidSubmit}
      />
    </div>
  );
};