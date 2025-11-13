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
  Users, 
  Eye,
  CheckCircle,
  Calendar,
  Mail,
  Edit3,
  Trash2,
  AlertTriangle
} from 'lucide-react';

interface ManageUsersProps {
  onNavigate: (page: string) => void;
}

// Database schema compliant interface
interface UserData {
  id: string;
  email: string;
  role: 'STARTUP' | 'INVESTOR' | 'ADMIN';
  created_at: string;
  // From profiles table join
  name?: string;
  description?: string;
  industry?: string; // Only for startups
  preferences?: any; // JSONB for investors
}

export const ManageUsers: React.FC<ManageUsersProps> = ({ onNavigate }) => {
  const [selectedTab, setSelectedTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Edit form state
  const [editData, setEditData] = useState({
    email: '',
    role: 'STARTUP' as 'STARTUP' | 'INVESTOR' | 'ADMIN',
    name: '',
    description: '',
    industry: '', // Only for startups
    preferences: { // Only for investors
      industries: [] as string[],
      minAmount: 0
    }
  });

  // Mock data following exact database schema
  const users: UserData[] = [
    {
      id: 'user001',
      email: 'contact@techflow.com',
      role: 'STARTUP',
      created_at: '2024-01-15T10:30:00Z',
      name: 'TechFlow Systems',
      description: 'AI-powered analytics platform for e-commerce businesses',
      industry: 'Technology'
    },
    {
      id: 'user002',
      email: 'raj@rajventures.com',
      role: 'INVESTOR',
      created_at: '2023-11-20T14:20:00Z',
      name: 'Raj Ventures Capital',
      description: 'Early-stage technology investor focused on SaaS and fintech startups',
      preferences: {
        industries: ['Technology', 'Finance'],
        minAmount: 1000000
      }
    },
    {
      id: 'user003',
      email: 'deals@mumbaiangels.com',
      role: 'INVESTOR',
      created_at: '2024-01-18T09:15:00Z',
      name: 'Mumbai Angels Network',
      description: 'Angel investment network connecting startups with investors',
      preferences: {
        industries: ['Technology', 'Healthcare'],
        minAmount: 500000
      }
    },
    {
      id: 'user004',
      email: 'info@greentech.in',
      role: 'STARTUP',
      created_at: '2023-08-15T16:45:00Z',
      name: 'GreenTech Innovations',
      description: 'Renewable energy solutions for commercial applications',
      industry: 'Energy'
    },
    {
      id: 'user005',
      email: 'admin@optrabidz.com',
      role: 'ADMIN',
      created_at: '2023-01-01T00:00:00Z',
      name: 'Admin User',
      description: 'Platform administrator'
    }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'STARTUP': return 'bg-blue-100 text-blue-800';
      case 'INVESTOR': return 'bg-green-100 text-green-800';
      case 'ADMIN': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    const matchesTab = selectedTab === 'all' ||
      (selectedTab === 'startups' && user.role === 'STARTUP') ||
      (selectedTab === 'investors' && user.role === 'INVESTOR') ||
      (selectedTab === 'admins' && user.role === 'ADMIN');

    return matchesSearch && matchesRole && matchesTab;
  });

  const handleViewDetails = (user: UserData) => {
    setSelectedUser(user);
    setIsDetailsOpen(true);
  };

  const handleEdit = (user: UserData) => {
    setSelectedUser(user);
    setEditData({
      email: user.email,
      role: user.role,
      name: user.name || '',
      description: user.description || '',
      industry: user.industry || '',
      preferences: user.preferences || { industries: [], minAmount: 0 }
    });
    setIsEditOpen(true);
  };

  const handleDelete = (user: UserData) => {
    setSelectedUser(user);
    setIsDeleteOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedUser) return;
    
    setActionLoading('edit');
    
    // Mock API call - would update users and profiles tables
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setSuccessMessage(`User ${editData.name} updated successfully!`);
    setActionLoading(null);
    setIsEditOpen(false);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleConfirmDelete = async () => {
    if (!selectedUser) return;
    
    setActionLoading('delete');
    
    // Mock API call - would delete from users and profiles tables
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setSuccessMessage(`User ${selectedUser.name} deleted successfully!`);
    setActionLoading(null);
    setIsDeleteOpen(false);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleEditInputChange = (field: string, value: any) => {
    if (field.startsWith('preferences.')) {
      const prefField = field.split('.')[1];
      setEditData(prev => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          [prefField]: value
        }
      }));
    } else {
      setEditData(prev => ({ ...prev, [field]: value }));
    }
  };

  // Calculate summary stats
  const stats = {
    total: users.length,
    startups: users.filter(u => u.role === 'STARTUP').length,
    investors: users.filter(u => u.role === 'INVESTOR').length,
    admins: users.filter(u => u.role === 'ADMIN').length
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Startups</p>
                <p className="text-xl font-bold">{stats.startups}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Investors</p>
                <p className="text-xl font-bold">{stats.investors}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Admins</p>
                <p className="text-xl font-bold">{stats.admins}</p>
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
            <span>Filter Users</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="STARTUP">Startup</SelectItem>
                  <SelectItem value="INVESTOR">Investor</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('all');
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User List */}
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>View and manage user accounts and profiles</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
              <TabsTrigger value="startups">Startups ({stats.startups})</TabsTrigger>
              <TabsTrigger value="investors">Investors ({stats.investors})</TabsTrigger>
              <TabsTrigger value="admins">Admins ({stats.admins})</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
                  <p className="text-gray-600">No users match the selected criteria.</p>
                </div>
              ) : (
                filteredUsers.map(user => (
                  <Card key={user.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-semibold">{user.name}</h3>
                            <Badge className={`${getRoleColor(user.role)} border-0`}>
                              {user.role}
                            </Badge>
                          </div>

                          <div className="text-sm text-gray-600">
                            <p>{user.description}</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center space-x-2">
                              <Mail className="h-4 w-4 text-gray-400" />
                              <span>{user.email}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span>Joined {formatDate(user.created_at)}</span>
                            </div>
                          </div>

                          {user.role === 'STARTUP' && user.industry && (
                            <div className="text-sm">
                              <span className="text-gray-600">Industry:</span>
                              <span className="ml-2 font-medium">{user.industry}</span>
                            </div>
                          )}

                          {user.role === 'INVESTOR' && user.preferences && (
                            <div className="text-sm">
                              <span className="text-gray-600">Investment Focus:</span>
                              <span className="ml-2 font-medium">
                                {user.preferences.industries?.join(', ')} • Min: ₹{user.preferences.minAmount?.toLocaleString('en-IN')}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex space-x-2 ml-4">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetails(user)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleEdit(user)}>
                            <Edit3 className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => handleDelete(user)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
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

      {/* User Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>
              Database information for {selectedUser?.name}
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-6">
              {/* Users Table Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Account Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Email:</strong> {selectedUser.email}</div>
                    <div><strong>Role:</strong> {selectedUser.role}</div>
                    <div><strong>Created:</strong> {formatDate(selectedUser.created_at)}</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Profile Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Name:</strong> {selectedUser.name || 'Not provided'}</div>
                    <div><strong>Description:</strong> {selectedUser.description || 'Not provided'}</div>
                    {selectedUser.role === 'STARTUP' && (
                      <div><strong>Industry:</strong> {selectedUser.industry || 'Not specified'}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Investor Preferences (JSONB) */}
              {selectedUser.role === 'INVESTOR' && selectedUser.preferences && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Investment Preferences</h4>
                  <div className="bg-gray-50 p-4 rounded-lg text-sm">
                    <div className="space-y-1">
                      {selectedUser.preferences.industries && (
                        <div>
                          <strong>Industries:</strong> {selectedUser.preferences.industries.join(', ')}
                        </div>
                      )}
                      {selectedUser.preferences.minAmount && (
                        <div>
                          <strong>Minimum Amount:</strong> ₹{selectedUser.preferences.minAmount.toLocaleString('en-IN')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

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

      {/* Edit User Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user account and profile information
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Users Table Fields */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Account Information</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email *</Label>
                  <Input
                    id="edit-email"
                    value={editData.email}
                    onChange={(e) => handleEditInputChange('email', e.target.value)}
                    placeholder="user@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-role">Role *</Label>
                  <Select 
                    value={editData.role} 
                    onValueChange={(value: 'STARTUP' | 'INVESTOR' | 'ADMIN') => handleEditInputChange('role', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STARTUP">Startup</SelectItem>
                      <SelectItem value="INVESTOR">Investor</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Profiles Table Fields */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Profile Information</h4>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Name / Company Name</Label>
                  <Input
                    id="edit-name"
                    value={editData.name}
                    onChange={(e) => handleEditInputChange('name', e.target.value)}
                    placeholder="Enter name or company name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea
                    id="edit-description"
                    value={editData.description}
                    onChange={(e) => handleEditInputChange('description', e.target.value)}
                    rows={3}
                    placeholder="Describe the user or company..."
                  />
                </div>

                {/* Industry field - only for startups */}
                {editData.role === 'STARTUP' && (
                  <div className="space-y-2">
                    <Label htmlFor="edit-industry">Industry</Label>
                    <Select 
                      value={editData.industry} 
                      onValueChange={(value) => handleEditInputChange('industry', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Technology">Technology</SelectItem>
                        <SelectItem value="Healthcare">Healthcare</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="Education">Education</SelectItem>
                        <SelectItem value="Retail">Retail</SelectItem>
                        <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                        <SelectItem value="Energy">Energy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Preferences field - only for investors */}
                {editData.role === 'INVESTOR' && (
                  <div className="space-y-4">
                    <Label>Investment Preferences</Label>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit-min-amount">Minimum Investment Amount (₹)</Label>
                      <Input
                        id="edit-min-amount"
                        type="number"
                        value={editData.preferences.minAmount}
                        onChange={(e) => handleEditInputChange('preferences.minAmount', parseInt(e.target.value) || 0)}
                        placeholder="500000"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Preferred Industries</Label>
                      <div className="text-sm text-gray-600">
                        Current: {editData.preferences.industries.join(', ') || 'None selected'}
                      </div>
                      <p className="text-xs text-gray-500">
                        Note: Industry preferences are stored as JSONB and would require a more complex interface to edit individual items.
                      </p>
                    </div>
                  </div>
                )}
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

      {/* Delete User Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span>Delete User</span>
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the user account and all associated data.
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-4">
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <h4 className="font-medium text-red-900 mb-2">User to be deleted:</h4>
                <div className="text-sm text-red-800 space-y-1">
                  <div><strong>Name:</strong> {selectedUser.name}</div>
                  <div><strong>Email:</strong> {selectedUser.email}</div>
                  <div><strong>Role:</strong> {selectedUser.role}</div>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <h4 className="font-medium">This will delete:</h4>
                    <ul className="mt-1 list-disc list-inside space-y-1">
                      <li>User account from users table</li>
                      <li>User profile from profiles table</li>
                      <li>All associated listings (if startup)</li>
                      <li>All associated bids (if investor)</li>
                      <li>All related notifications</li>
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
                  {actionLoading === 'delete' ? 'Deleting...' : 'Delete User'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};