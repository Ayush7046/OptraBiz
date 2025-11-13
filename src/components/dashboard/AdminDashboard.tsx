import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Users, 
  FileText, 
  CheckCircle
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

// Database schema compliant interfaces
interface UserData {
  id: string;
  email: string;
  role: 'STARTUP' | 'INVESTOR' | 'ADMIN';
  created_at: string;
  // From profiles table join
  name?: string;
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
  // From profiles table join
  startup_name?: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [successMessage, setSuccessMessage] = useState('');

  // Mock data following exact database schema
  const recentUsers: UserData[] = [
    {
      id: 'user001',
      email: 'contact@techflow.com',
      role: 'STARTUP',
      created_at: '2024-01-18T16:45:00Z',
      name: 'TechFlow Systems'
    },
    {
      id: 'user002', 
      email: 'deals@rajventures.com',
      role: 'INVESTOR',
      created_at: '2024-01-17T14:20:00Z',
      name: 'Raj Ventures Capital'
    }
  ];

  const pendingListings: ListingData[] = [
    {
      id: 'list001',
      description: 'AI-powered analytics platform for e-commerce businesses to understand customer behavior',
      amount: 5000000,
      repayment_terms: {
        type: 'revenue-based',
        percent: 15,
        duration_months: 30
      },
      status: 'PENDING_APPROVAL',
      created_at: '2024-01-20T10:30:00Z',
      startup_name: 'TechFlow Systems'
    },
    {
      id: 'list002',
      description: 'Healthcare mobile app connecting patients with certified doctors for online consultations',
      amount: 3000000,
      repayment_terms: {
        type: 'fixed-monthly',
        percent: 12,
        duration_months: 24
      },
      status: 'PENDING_APPROVAL',
      created_at: '2024-01-19T09:15:00Z',
      startup_name: 'MedConnect Solutions'
    }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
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

  return (
    <div className="space-y-6">
      {successMessage && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription className="text-green-700">{successMessage}</AlertDescription>
        </Alert>
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('manage-users')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span>Manage Users</span>
            </CardTitle>
            <CardDescription>View and manage user accounts</CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('manage-listings')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-green-600" />
              <span>Manage Listings</span>
            </CardTitle>
            <CardDescription>View and manage funding listings</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Users ({recentUsers.length})</CardTitle>
            <CardDescription>Latest user registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentUsers.length === 0 ? (
                <p className="text-gray-600 text-center py-4">No recent users</p>
              ) : (
                recentUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{user.role}</Badge>
                      </div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500">Registered: {formatDate(user.created_at)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pending Approvals */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Approvals ({pendingListings.length})</CardTitle>
            <CardDescription>Listings awaiting admin approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingListings.length === 0 ? (
                <p className="text-gray-600 text-center py-4">No pending approvals</p>
              ) : (
                pendingListings.map(listing => (
                  <div key={listing.id} className="flex items-center justify-between p-4 border rounded-lg border-l-4 border-l-yellow-500">
                    <div className="space-y-1 flex-1">
                      <p className="font-medium">{listing.description}</p>
                      <p className="text-sm text-gray-600">
                        {listing.startup_name} • {formatCurrency(listing.amount)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {listing.repayment_terms.type} • {listing.repayment_terms.percent}% • {listing.repayment_terms.duration_months} months
                      </p>
                      <p className="text-xs text-gray-500">Submitted: {formatDate(listing.created_at)}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-yellow-100 text-yellow-800 border-0">
                        {listing.status.replace('_', ' ')}
                      </Badge>
                      <Button size="sm" onClick={() => onNavigate('manage-listings')}>
                        Review
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};