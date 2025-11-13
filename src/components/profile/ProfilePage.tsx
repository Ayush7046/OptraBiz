import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { 
  ArrowLeft, 
  Save, 
  User, 
  Mail, 
  CheckCircle,
  Edit3
} from 'lucide-react';

interface ProfilePageProps {
  onNavigate: (page: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
  const { user, getUserProfile } = useAuth();
  const profile = user ? getUserProfile(user.id) : null;
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);  
  const [successMessage, setSuccessMessage] = useState('');
  
  // Initialize form data with actual database values
  const [profileData, setProfileData] = useState({
    name: profile?.name || '',
    description: profile?.description || '',
    industry: profile?.industry || '' // Only for startups, undefined for others
  });

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    // Mock API call - would update the profiles table
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setSuccessMessage('Profile updated successfully!');
    setIsEditing(false);
    setIsSaving(false);
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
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

  if (!user || !profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Summary - Database driven */}
        <Card className="lg:col-span-1">
          <CardHeader className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
              {profile.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            
            <CardTitle className="text-xl">{profile.name}</CardTitle>
            <CardDescription className="flex items-center justify-center space-x-2">
              <Badge className={`${getRoleColor(user.role)} border-0`}>
                {user.role}
              </Badge>
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-3 text-gray-600">
                <Mail className="h-4 w-4" />
                <span>{user.email}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Account Details</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Member since: {formatDate(user.created_at)}</div>
                <div>Account type: {user.role}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Details - Database driven */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Manage your profile details</CardDescription>
              </div>
              <Button
                variant={isEditing ? "outline" : "default"}
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center space-x-2"
              >
                <Edit3 className="h-4 w-4" />
                <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name / Company Name</Label>
                  <Input
                    id="name"
                    value={profileData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    disabled={!isEditing}
                    placeholder="Enter your name or company name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={profileData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    disabled={!isEditing}
                    rows={3}
                    placeholder="Describe yourself or your company..."
                  />
                </div>

                {user.role === 'STARTUP' && (
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Select
                      value={profileData.industry}
                      onValueChange={(value) => handleInputChange('industry', value)}
                      disabled={!isEditing}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select your industry" />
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

                {user.role === 'INVESTOR' && profile.preferences && (
                  <div className="space-y-2">
                    <Label>Investment Preferences</Label>
                    <div className="bg-gray-50 p-3 rounded border text-sm">
                      <div className="space-y-1">
                        {profile.preferences.industries && (
                          <div>
                            <span className="font-medium">Industries:</span> {profile.preferences.industries.join(', ')}
                          </div>
                        )}
                        {profile.preferences.minAmount && (
                          <div>
                            <span className="font-medium">Min Investment:</span> ₹{profile.preferences.minAmount.toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {user.role === 'STARTUP' && profile.revenue_data && (
                  <div className="space-y-2">
                    <Label>Financial Information</Label>
                    <div className="bg-gray-50 p-3 rounded border text-sm">
                      <div>
                        <span className="font-medium">Current Revenue:</span> ₹{profile.revenue_data.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="flex justify-end space-x-3 pt-6 border-t">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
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
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};