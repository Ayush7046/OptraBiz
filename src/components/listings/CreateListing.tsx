import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';
import { ArrowLeft, Save } from 'lucide-react';

interface CreateListingProps {
  onNavigate: (page: string) => void;
}

export const CreateListing: React.FC<CreateListingProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    repayment_terms: {
      type: '',
      percent: '',
      duration_months: ''
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('repayment_terms.')) {
      const termField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        repayment_terms: {
          ...prev.repayment_terms,
          [termField]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setSuccessMessage('Listing created successfully and submitted for admin approval!');
    setIsSubmitting(false);
    
    // Reset form after success
    setTimeout(() => {
      onNavigate('my-listings');
    }, 2000);
  };

  const formatCurrency = (value: string) => {
    const number = value.replace(/[^\d]/g, '');
    if (!number) return '';
    return new Intl.NumberFormat('en-IN').format(parseInt(number));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Create Funding Request</h1>
        <Button variant="outline" onClick={() => onNavigate('dashboard')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      {successMessage && (
        <Alert>
          <AlertDescription className="text-green-700">{successMessage}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Funding Request Details</CardTitle>
          <CardDescription>
            Provide details about your funding requirements. All fields are required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Business Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe your business, what you do, your market, and why you need funding..."
                rows={4}
                required
              />
              <p className="text-sm text-gray-500">
                Provide a comprehensive description of your business and funding needs
              </p>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Funding Amount (₹) *</Label>
              <Input
                id="amount"
                type="text"
                value={formData.amount}
                onChange={(e) => {
                  const formatted = formatCurrency(e.target.value);
                  handleInputChange('amount', formatted);
                }}
                placeholder="e.g., 50,00,000"
                required
              />
              <p className="text-sm text-gray-500">
                Enter the total amount you need to raise
              </p>
            </div>

            {/* Repayment Terms */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Repayment Terms</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="repayment-type">Repayment Type *</Label>
                  <Select 
                    value={formData.repayment_terms.type} 
                    onValueChange={(value) => handleInputChange('repayment_terms.type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="revenue-based">Revenue-Based</SelectItem>
                      <SelectItem value="fixed-monthly">Fixed Monthly</SelectItem>
                      <SelectItem value="interest-only">Interest Only</SelectItem>
                      <SelectItem value="equity-conversion">Equity Conversion</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="percent">Percentage (%) *</Label>
                  <Input
                    id="percent"
                    type="number"
                    step="0.1"
                    min="0"
                    max="50"
                    value={formData.repayment_terms.percent}
                    onChange={(e) => handleInputChange('repayment_terms.percent', e.target.value)}
                    placeholder="e.g., 15"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (Months) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    max="120"
                    value={formData.repayment_terms.duration_months}
                    onChange={(e) => handleInputChange('repayment_terms.duration_months', e.target.value)}
                    placeholder="e.g., 24"
                    required
                  />
                </div>
              </div>


            </div>

            <div className="flex justify-end space-x-4 pt-6">
              <Button type="button" variant="outline" onClick={() => onNavigate('dashboard')}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  'Creating...'
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Create Listing
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};