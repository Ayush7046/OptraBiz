import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { 
  DollarSign, 
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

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
}

interface SubmitBidProps {
  listing: ListingData | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bidData: any) => void;
}

export const SubmitBid: React.FC<SubmitBidProps> = ({ 
  listing, 
  isOpen, 
  onClose, 
  onSubmit 
}) => {
  // Database schema compliant state
  const [bidData, setBidData] = useState({
    amount: '',
    interest_rate: '',
    terms: {
      duration_months: '',
      payment_type: '',
      additional_terms: ''
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!listing) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('terms.')) {
      const termField = field.split('.')[1];
      setBidData(prev => ({
        ...prev,
        terms: {
          ...prev.terms,
          [termField]: value
        }
      }));
    } else {
      setBidData(prev => ({ ...prev, [field]: value }));
    }
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!bidData.amount) {
      newErrors.amount = 'Bid amount is required';
    } else if (parseInt(bidData.amount.replace(/,/g, '')) <= 0) {
      newErrors.amount = 'Bid amount must be greater than 0';
    } else if (parseInt(bidData.amount.replace(/,/g, '')) > listing.amount) {
      newErrors.amount = 'Bid amount cannot exceed requested amount';
    }

    if (!bidData.interest_rate) {
      newErrors.interest_rate = 'Interest rate is required';
    } else if (parseFloat(bidData.interest_rate) < 0 || parseFloat(bidData.interest_rate) > 50) {
      newErrors.interest_rate = 'Interest rate must be between 0% and 50%';
    }

    if (!bidData.terms.duration_months) {
      newErrors.duration_months = 'Duration is required';
    }

    if (!bidData.terms.payment_type) {
      newErrors.payment_type = 'Payment type is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    const fullBidData = {
      listing_id: listing.id,
      amount: parseInt(bidData.amount.replace(/,/g, '')),
      interest_rate: parseFloat(bidData.interest_rate),
      terms: {
        duration_months: parseInt(bidData.terms.duration_months),
        payment_type: bidData.terms.payment_type,
        additional_terms: bidData.terms.additional_terms
      },
      status: 'PENDING',
      created_at: new Date().toISOString()
    };

    onSubmit(fullBidData);
    setIsSubmitting(false);

    // Reset form
    setBidData({
      amount: '',
      interest_rate: '',
      terms: {
        duration_months: '',
        payment_type: '',
        additional_terms: ''
      }
    });
  };

  const formatNumber = (value: string) => {
    const number = value.replace(/[^\d]/g, '');
    if (!number) return '';
    return new Intl.NumberFormat('en-IN').format(parseInt(number));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Submit Investment Bid</DialogTitle>
          <DialogDescription>
            Make an investment proposal for this listing
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Listing Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">{listing.description}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Requested Amount:</span>
                <span className="ml-2 font-medium">{formatCurrency(listing.amount)}</span>
              </div>
              <div>
                <span className="text-gray-600">Status:</span>
                <span className="ml-2 font-medium">{listing.status}</span>
              </div>
            </div>
          </div>

          {/* Bid Form - Database Schema Compliant */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Your Bid Amount (₹) *</Label>
                <Input
                  id="amount"
                  value={bidData.amount}
                  onChange={(e) => handleInputChange('amount', formatNumber(e.target.value))}
                  placeholder="e.g., 45,00,000"
                  className={errors.amount ? 'border-red-500' : ''}
                />
                {errors.amount && (
                  <p className="text-sm text-red-600">{errors.amount}</p>
                )}
                <p className="text-xs text-gray-500">
                  Maximum: {formatCurrency(listing.amount)}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="interest_rate">Interest Rate (% per annum) *</Label>
                <Input
                  id="interest_rate"
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  value={bidData.interest_rate}
                  onChange={(e) => handleInputChange('interest_rate', e.target.value)}
                  placeholder="e.g., 12.5"
                  className={errors.interest_rate ? 'border-red-500' : ''}
                />
                {errors.interest_rate && (
                  <p className="text-sm text-red-600">{errors.interest_rate}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration_months">Duration (months) *</Label>
                <Select 
                  value={bidData.terms.duration_months} 
                  onValueChange={(value) => handleInputChange('terms.duration_months', value)}
                >
                  <SelectTrigger className={errors.duration_months ? 'border-red-500' : ''}>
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
                {errors.duration_months && (
                  <p className="text-sm text-red-600">{errors.duration_months}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_type">Payment Type *</Label>
                <Select 
                  value={bidData.terms.payment_type} 
                  onValueChange={(value) => handleInputChange('terms.payment_type', value)}
                >
                  <SelectTrigger className={errors.payment_type ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select payment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="revenue-based">Revenue-Based</SelectItem>
                    <SelectItem value="fixed-monthly">Fixed Monthly</SelectItem>
                    <SelectItem value="interest-only">Interest Only</SelectItem>
                    <SelectItem value="bullet-payment">Bullet Payment</SelectItem>
                  </SelectContent>
                </Select>
                {errors.payment_type && (
                  <p className="text-sm text-red-600">{errors.payment_type}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="additional_terms">Additional Terms (Optional)</Label>
              <Input
                id="additional_terms"
                value={bidData.terms.additional_terms}
                onChange={(e) => handleInputChange('terms.additional_terms', e.target.value)}
                placeholder="Any additional terms or conditions..."
              />
            </div>
          </div>

          {/* Important Notes */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Important:</strong> This bid is binding once submitted. The startup will review and respond to your proposal.
            </AlertDescription>
          </Alert>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? (
                'Submitting...'
              ) : (
                <>
                  <DollarSign className="h-4 w-4 mr-2" />
                  Submit Bid
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};