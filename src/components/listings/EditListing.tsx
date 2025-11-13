import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { 
  ArrowLeft, 
  Save, 
  CheckCircle,
  AlertTriangle,
  DollarSign
} from 'lucide-react';

interface EditListingProps {
  onNavigate: (page: string) => void;
  listingId?: string;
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
  updated_at?: string;
}

export const EditListing: React.FC<EditListingProps> = ({ onNavigate, listingId }) => {
  const [listingData, setListingData] = useState({
    description: '',
    amount: '',
    repayment_terms: {
      type: '',
      percent: '',
      duration_months: ''
    },
    status: 'OPEN' as 'OPEN' | 'FUNDED' | 'CLOSED'
  });
  const [originalListing, setOriginalListing] = useState<ListingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMessage, setSuccessMessage] = useState('');

  // Mock data - in real app, this would fetch from API using listingId
  const mockListings: ListingData[] = [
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
      created_at: '2024-01-15T10:30:00Z'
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
      status: 'FUNDED',
      created_at: '2024-01-10T09:15:00Z'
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
      status: 'CLOSED',
      created_at: '2024-01-05T16:45:00Z'
    }
  ];

  useEffect(() => {
    // Simulate loading listing data
    const loadListing = async () => {
      setIsLoading(true);
      
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const listing = mockListings.find(l => l.id === listingId) || mockListings[0];
      setOriginalListing(listing);
      
      setListingData({
        description: listing.description,
        amount: listing.amount.toString(),
        repayment_terms: {
          type: listing.repayment_terms.type,
          percent: listing.repayment_terms.percent.toString(),
          duration_months: listing.repayment_terms.duration_months.toString()
        },
        status: listing.status
      });
      
      setIsLoading(false);
    };

    loadListing();
  }, [listingId]);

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

  const formatNumber = (value: string) => {
    const number = value.replace(/[^\d]/g, '');
    if (!number) return '';
    return new Intl.NumberFormat('en-IN').format(parseInt(number));
  };

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('repayment_terms.')) {
      const termField = field.split('.')[1];
      setListingData(prev => ({
        ...prev,
        repayment_terms: {
          ...prev.repayment_terms,
          [termField]: value
        }
      }));
    } else if (field === 'amount') {
      setListingData(prev => ({ ...prev, [field]: formatNumber(value) }));
    } else {
      setListingData(prev => ({ ...prev, [field]: value }));
    }

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!listingData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (listingData.description.length < 50) {
      newErrors.description = 'Description must be at least 50 characters';
    }

    if (!listingData.amount) {
      newErrors.amount = 'Funding amount is required';
    } else if (parseInt(listingData.amount.replace(/,/g, '')) < 100000) {
      newErrors.amount = 'Minimum funding amount is ₹1,00,000';
    }

    if (!listingData.repayment_terms.type) {
      newErrors.repayment_type = 'Repayment type is required';
    }

    if (!listingData.repayment_terms.percent) {
      newErrors.repayment_percent = 'Interest/percentage is required';
    } else if (parseFloat(listingData.repayment_terms.percent) <= 0 || parseFloat(listingData.repayment_terms.percent) > 50) {
      newErrors.repayment_percent = 'Interest/percentage must be between 0.1% and 50%';
    }

    if (!listingData.repayment_terms.duration_months) {
      newErrors.repayment_duration = 'Duration is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsSaving(true);

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    setSuccessMessage('Listing updated successfully!');
    setIsSaving(false);

    // Navigate back after success
    setTimeout(() => {
      onNavigate('my-listings');
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-green-100 text-green-800';
      case 'FUNDED': return 'bg-blue-100 text-blue-800';
      case 'CLOSED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Edit Listing</h1>
          <Button variant="outline" onClick={() => onNavigate('my-listings')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Listings
          </Button>
        </div>
        
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600">Loading listing...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!originalListing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Edit Listing</h1>
          <Button variant="outline" onClick={() => onNavigate('my-listings')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Listings
          </Button>
        </div>
        
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-red-700">
            Listing not found. Please go back and try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Edit Listing</h1>
        <Button variant="outline" onClick={() => onNavigate('my-listings')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to My Listings
        </Button>
      </div>

      {successMessage && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription className="text-green-700">{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Listing Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Listing Information</CardTitle>
              <CardDescription>Update your funding request details</CardDescription>
            </div>
            <Badge className={`${getStatusColor(originalListing.status)} border-0`}>
              {originalListing.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <span className="font-medium">Created:</span> {formatDate(originalListing.created_at)}
            </div>
            <div>
              <span className="font-medium">Current Amount:</span> {formatCurrency(originalListing.amount)}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Form */}
      <Card>
        <CardHeader>
          <CardTitle>Edit Details</CardTitle>
          <CardDescription>Modify your listing information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="description">Project Description *</Label>
            <Textarea
              id="description"
              value={listingData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={4}
              placeholder="Describe your project, business model, and how you plan to use the funding..."
              className={errors.description ? 'border-red-500' : ''}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description}</p>
            )}
            <p className="text-xs text-gray-500">
              {listingData.description.length}/500 characters (minimum 50 required)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="amount">Funding Amount (₹) *</Label>
              <Input
                id="amount"
                value={listingData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                placeholder="e.g., 50,00,000"
                className={errors.amount ? 'border-red-500' : ''}
              />
              {errors.amount && (
                <p className="text-sm text-red-600">{errors.amount}</p>
              )}
              <p className="text-xs text-gray-500">Minimum: ₹1,00,000</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Listing Status</Label>
              <Select 
                value={listingData.status} 
                onValueChange={(value: 'OPEN' | 'FUNDED' | 'CLOSED') => handleInputChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OPEN">Open</SelectItem>
                  <SelectItem value="FUNDED">Funded</SelectItem>
                  <SelectItem value="CLOSED">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="repayment_type">Repayment Type *</Label>
              <Select 
                value={listingData.repayment_terms.type} 
                onValueChange={(value) => handleInputChange('repayment_terms.type', value)}
              >
                <SelectTrigger className={errors.repayment_type ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select repayment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue-based">Revenue-Based Financing</SelectItem>
                  <SelectItem value="fixed-monthly">Fixed Monthly Payments</SelectItem>
                  <SelectItem value="interest-only">Interest-Only Payments</SelectItem>
                  <SelectItem value="bullet-payment">Bullet Payment</SelectItem>
                </SelectContent>
              </Select>
              {errors.repayment_type && (
                <p className="text-sm text-red-600">{errors.repayment_type}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="repayment_percent">Interest/Revenue % *</Label>
              <Input
                id="repayment_percent"
                type="number"
                step="0.1"
                min="0.1"
                max="50"
                value={listingData.repayment_terms.percent}
                onChange={(e) => handleInputChange('repayment_terms.percent', e.target.value)}
                placeholder="e.g., 15"
                className={errors.repayment_percent ? 'border-red-500' : ''}
              />
              {errors.repayment_percent && (
                <p className="text-sm text-red-600">{errors.repayment_percent}</p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="repayment_duration">Duration (months) *</Label>
              <Select 
                value={listingData.repayment_terms.duration_months} 
                onValueChange={(value) => handleInputChange('repayment_terms.duration_months', value)}
              >
                <SelectTrigger className={errors.repayment_duration ? 'border-red-500' : ''}>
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
              {errors.repayment_duration && (
                <p className="text-sm text-red-600">{errors.repayment_duration}</p>
              )}
            </div>
          </div>

          {/* Important Notes */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Important:</strong> Changes to funding amount or repayment terms may affect existing bids. 
              Investors will be notified of significant changes.
            </AlertDescription>
          </Alert>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={() => onNavigate('my-listings')} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                'Saving...'
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};