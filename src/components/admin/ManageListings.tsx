import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Alert, AlertDescription } from '../ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  FileText, 
  Eye,
  CheckCircle,
  Calendar,
  DollarSign,
  Building,
  Edit3,
  Trash2,
  AlertTriangle,
  X
} from 'lucide-react';

interface ManageListingsProps {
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
  status: 'PENDING_APPROVAL' | 'OPEN' | 'FUNDED' | 'CLOSED' | 'REJECTED';
  created_at: string;
  // Additional data from joins
  startup_name?: string; // from profiles table join
  startup_email?: string; // from users table join
}

export const ManageListings: React.FC<ManageListingsProps> = ({ onNavigate }) => {
  const [selectedTab, setSelectedTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedListing, setSelectedListing] = useState<ListingData | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Edit form state
  const [editData, setEditData] = useState({
    description: '',
    amount: '',
    repayment_terms: {
      type: '',
      percent: '',
      duration_months: ''
    },
    status: 'OPEN' as 'PENDING_APPROVAL' | 'OPEN' | 'FUNDED' | 'CLOSED' | 'REJECTED'
  });

  // Mock data following exact database schema with approval workflow
  const listings: ListingData[] = [
    {
      id: 'list001',
      description: 'AI-powered analytics platform for e-commerce businesses to understand customer behavior and optimize their sales funnel',
      amount: 5000000,
      repayment_terms: {
        type: 'revenue-based',
        percent: 15,
        duration_months: 30
      },
      status: 'PENDING_APPROVAL',
      created_at: '2024-01-20T10:30:00Z',
      startup_name: 'TechFlow Systems',
      startup_email: 'contact@techflow.com'
    },
    {
      id: 'list002',
      description: 'Healthcare mobile app connecting patients with certified doctors for online consultations. Already serving users with strong growth.',
      amount: 3000000,
      repayment_terms: {
        type: 'fixed-monthly',
        percent: 12,
        duration_months: 24
      },
      status: 'OPEN',
      created_at: '2024-01-15T09:15:00Z',
      startup_name: 'MedConnect Solutions',
      startup_email: 'info@medconnect.com'
    },
    {
      id: 'list003',
      description: 'Interactive online learning platform for K-12 students with gamified content and adaptive learning algorithms',
      amount: 4500000,
      repayment_terms: {
        type: 'revenue-based',
        percent: 18,
        duration_months: 24
      },
      status: 'FUNDED',
      created_at: '2024-01-10T11:30:00Z',
      startup_name: 'EduNova Technologies',
      startup_email: 'team@edunova.com'
    },
    {
      id: 'list004',
      description: 'Green energy solar panel installation business expansion to serve commercial clients across Maharashtra',
      amount: 8000000,
      repayment_terms: {
        type: 'interest-only',
        percent: 12,
        duration_months: 60
      },
      status: 'CLOSED',
      created_at: '2024-01-05T14:20:00Z',
      startup_name: 'SolarTech Innovations',
      startup_email: 'solar@solartech.com'
    },
    {
      id: 'list005',
      description: 'Cryptocurrency trading platform with high-risk investment model and unclear compliance documentation',
      amount: 15000000,
      repayment_terms: {
        type: 'revenue-based',
        percent: 25,
        duration_months: 48
      },
      status: 'REJECTED',
      created_at: '2024-01-08T14:20:00Z',
      startup_name: 'CryptoTech Startup',
      startup_email: 'info@cryptotech.com'
    }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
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

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.startup_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || listing.status === statusFilter;
    
    const matchesTab = selectedTab === 'all' ||
      (selectedTab === 'pending' && listing.status === 'PENDING_APPROVAL') ||
      (selectedTab === 'open' && listing.status === 'OPEN') ||
      (selectedTab === 'funded' && listing.status === 'FUNDED') ||
      (selectedTab === 'rejected' && listing.status === 'REJECTED');

    return matchesSearch && matchesStatus && matchesTab;
  });

  const handleViewDetails = (listing: ListingData) => {
    setSelectedListing(listing);
    setIsDetailsOpen(true);
  };

  const handleEdit = (listing: ListingData) => {
    setSelectedListing(listing);
    setEditData({
      description: listing.description,
      amount: listing.amount.toString(),
      repayment_terms: {
        type: listing.repayment_terms.type,
        percent: listing.repayment_terms.percent.toString(),
        duration_months: listing.repayment_terms.duration_months.toString()
      },
      status: listing.status
    });
    setIsEditOpen(true);
  };

  const handleDelete = (listing: ListingData) => {
    setSelectedListing(listing);
    setIsDeleteOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedListing) return;
    
    setActionLoading('edit');
    
    // Mock API call - would update listings table
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setSuccessMessage(`Listing updated successfully!`);
    setActionLoading(null);
    setIsEditOpen(false);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleConfirmDelete = async () => {
    if (!selectedListing) return;
    
    setActionLoading('delete');
    
    // Mock API call - would delete from listings table and related bids
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setSuccessMessage(`Listing deleted successfully!`);
    setActionLoading(null);
    setIsDeleteOpen(false);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleApprove = async (listing: ListingData) => {
    setActionLoading('approve');
    
    // Mock API call - would update status to 'OPEN'
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setSuccessMessage(`Listing approved! It is now visible to investors.`);
    setActionLoading(null);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleReject = async (listing: ListingData) => {
    setActionLoading('reject');
    
    // Mock API call - would update status to 'REJECTED'
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setSuccessMessage(`Listing rejected. It will not be visible to investors.`);
    setActionLoading(null);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleEditInputChange = (field: string, value: any) => {
    if (field.startsWith('repayment_terms.')) {
      const termField = field.split('.')[1];
      setEditData(prev => ({
        ...prev,
        repayment_terms: {
          ...prev.repayment_terms,
          [termField]: value
        }
      }));
    } else {
      setEditData(prev => ({ ...prev, [field]: value }));
    }
  };

  const formatNumber = (value: string) => {
    const number = value.replace(/[^\d]/g, '');
    if (!number) return '';
    return new Intl.NumberFormat('en-IN').format(parseInt(number));
  };

  // Calculate summary stats
  const stats = {
    total: listings.length,
    pending: listings.filter(l => l.status === 'PENDING_APPROVAL').length,
    open: listings.filter(l => l.status === 'OPEN').length,
    funded: listings.filter(l => l.status === 'FUNDED').length,
    rejected: listings.filter(l => l.status === 'REJECTED').length,
    totalValue: listings.reduce((sum, l) => sum + l.amount, 0)
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Manage Listings</h1>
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

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Listings</p>
                <p className="text-xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-xl font-bold">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-xl font-bold">{stats.open}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Funded</p>
                <p className="text-xl font-bold">{stats.funded}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Rejected</p>
                <p className="text-xl font-bold">{stats.rejected}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Total Value</p>
                <p className="text-lg font-bold">{formatCurrency(stats.totalValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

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
              <Label>Search</Label>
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
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="PENDING_APPROVAL">Pending Approval</SelectItem>
                  <SelectItem value="OPEN">Open</SelectItem>
                  <SelectItem value="FUNDED">Funded</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Listing List */}
      <Card>
        <CardHeader>
          <CardTitle>Listing Management</CardTitle>
          <CardDescription>View and manage funding listings from startups</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({stats.pending})</TabsTrigger>
              <TabsTrigger value="open">Approved ({stats.open})</TabsTrigger>
              <TabsTrigger value="funded">Funded ({stats.funded})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({stats.rejected})</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {filteredListings.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No listings found</h3>
                  <p className="text-gray-600">No listings match the selected criteria.</p>
                </div>
              ) : (
                filteredListings.map(listing => (
                  <Card key={listing.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-semibold">Funding Request</h3>
                            <Badge className={`${getStatusColor(listing.status)} border-0`}>
                              {listing.status}
                            </Badge>
                          </div>

                          <p className="text-gray-600 text-sm line-clamp-2">{listing.description}</p>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div className="flex items-center space-x-2">
                              <Building className="h-4 w-4 text-gray-400" />
                              <span>{listing.startup_name}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span>Created {formatDate(listing.created_at)}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Type:</span>
                              <span className="ml-2 font-medium">{listing.repayment_terms.type}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Interest/Revenue:</span>
                              <span className="ml-2 font-medium">{listing.repayment_terms.percent}%</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Duration:</span>
                              <span className="ml-2 font-medium">{listing.repayment_terms.duration_months} months</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right ml-6">
                          <div className="text-2xl font-bold text-green-600">{formatCurrency(listing.amount)}</div>
                        </div>
                      </div>

                      <div className="flex justify-end items-center mt-4 pt-4 border-t">
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetails(listing)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                          
                          {listing.status === 'PENDING_APPROVAL' && (
                            <>
                              <Button 
                                size="sm" 
                                onClick={() => handleApprove(listing)}
                                disabled={actionLoading === 'approve'}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                {actionLoading === 'approve' ? 'Approving...' : 'Approve'}
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => handleReject(listing)}
                                disabled={actionLoading === 'reject'}
                              >
                                <X className="h-4 w-4 mr-2" />
                                {actionLoading === 'reject' ? 'Rejecting...' : 'Reject'}
                              </Button>
                            </>
                          )}
                          
                          {listing.status !== 'PENDING_APPROVAL' && (
                            <>
                              <Button size="sm" variant="outline" onClick={() => handleEdit(listing)}>
                                <Edit3 className="h-4 w-4 mr-2" />
                                Edit
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => handleDelete(listing)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Listing Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Listing Details</DialogTitle>
            <DialogDescription>
              Database information for listing {selectedListing?.id}
            </DialogDescription>
          </DialogHeader>

          {selectedListing && (
            <div className="space-y-6">
              {/* Listings Table Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Listing Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Amount:</strong> {formatCurrency(selectedListing.amount)}</div>
                    <div><strong>Status:</strong> 
                      <Badge className={`ml-2 ${getStatusColor(selectedListing.status)} border-0`}>
                        {selectedListing.status}
                      </Badge>
                    </div>
                    <div><strong>Created:</strong> {formatDate(selectedListing.created_at)}</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Startup Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Company:</strong> {selectedListing.startup_name}</div>
                    <div><strong>Email:</strong> {selectedListing.startup_email}</div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Description</h4>
                <p className="text-gray-700 text-sm leading-relaxed">{selectedListing.description}</p>
              </div>

              {/* Repayment Terms (JSONB) */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Repayment Terms</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <strong>Type:</strong> {selectedListing.repayment_terms.type}
                    </div>
                    <div>
                      <strong>Rate:</strong> {selectedListing.repayment_terms.percent}%
                    </div>
                    <div>
                      <strong>Duration:</strong> {selectedListing.repayment_terms.duration_months} months
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Listing Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Listing</DialogTitle>
            <DialogDescription>
              Update listing information in the database
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Listings Table Fields */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Listing Information</h4>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-description">Description *</Label>
                  <Textarea
                    id="edit-description"
                    value={editData.description}
                    onChange={(e) => handleEditInputChange('description', e.target.value)}
                    rows={4}
                    placeholder="Describe the funding request..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-amount">Funding Amount (₹) *</Label>
                    <Input
                      id="edit-amount"
                      value={editData.amount}
                      onChange={(e) => handleEditInputChange('amount', formatNumber(e.target.value))}
                      placeholder="e.g., 50,00,000"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-status">Status *</Label>
                    <Select 
                      value={editData.status} 
                      onValueChange={(value: 'PENDING_APPROVAL' | 'OPEN' | 'FUNDED' | 'CLOSED' | 'REJECTED') => handleEditInputChange('status', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING_APPROVAL">Pending Approval</SelectItem>
                        <SelectItem value="OPEN">Open</SelectItem>
                        <SelectItem value="FUNDED">Funded</SelectItem>
                        <SelectItem value="CLOSED">Closed</SelectItem>
                        <SelectItem value="REJECTED">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            {/* Repayment Terms (JSONB) */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Repayment Terms (JSONB)</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-type">Repayment Type *</Label>
                  <Select 
                    value={editData.repayment_terms.type} 
                    onValueChange={(value) => handleEditInputChange('repayment_terms.type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="revenue-based">Revenue-Based</SelectItem>
                      <SelectItem value="fixed-monthly">Fixed Monthly</SelectItem>
                      <SelectItem value="interest-only">Interest Only</SelectItem>
                      <SelectItem value="bullet-payment">Bullet Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-percent">Interest/Revenue % *</Label>
                  <Input
                    id="edit-percent"
                    type="number"
                    step="0.1"
                    min="0"
                    max="50"
                    value={editData.repayment_terms.percent}
                    onChange={(e) => handleEditInputChange('repayment_terms.percent', e.target.value)}
                    placeholder="e.g., 15"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-duration">Duration (months) *</Label>
                  <Select 
                    value={editData.repayment_terms.duration_months} 
                    onValueChange={(value) => handleEditInputChange('repayment_terms.duration_months', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12">12 months</SelectItem>
                      <SelectItem value="18">18 months</SelectItem>
                      <SelectItem value="24">24 months</SelectItem>
                      <SelectItem value="30">30 months</SelectItem>
                      <SelectItem value="36">36 months</SelectItem>
                      <SelectItem value="48">48 months</SelectItem>
                      <SelectItem value="60">60 months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button variant="outline" onClick={() => setIsEditOpen(false)} disabled={actionLoading === 'edit'}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} disabled={actionLoading === 'edit'}>
                {actionLoading === 'edit' ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Listing Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span>Delete Listing</span>
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the listing and all associated data.
            </DialogDescription>
          </DialogHeader>

          {selectedListing && (
            <div className="space-y-4">
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <h4 className="font-medium text-red-900 mb-2">Listing to be deleted:</h4>
                <div className="text-sm text-red-800 space-y-1">
                  <div><strong>Company:</strong> {selectedListing.startup_name}</div>
                  <div><strong>Amount:</strong> {formatCurrency(selectedListing.amount)}</div>
                  <div><strong>Status:</strong> {selectedListing.status}</div>
                  <div><strong>Description:</strong> {selectedListing.description.substring(0, 100)}...</div>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <h4 className="font-medium">This will delete:</h4>
                    <ul className="mt-1 list-disc list-inside space-y-1">
                      <li>Listing record from listings table</li>
                      <li>All associated bids from bids table</li>
                      <li>All related notifications from notifications table</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <Button variant="outline" onClick={() => setIsDeleteOpen(false)} disabled={actionLoading === 'delete'}>
                  Cancel
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleConfirmDelete} 
                  disabled={actionLoading === 'delete'}
                >
                  {actionLoading === 'delete' ? 'Deleting...' : 'Delete Listing'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};