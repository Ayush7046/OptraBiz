import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Building, TrendingUp, Shield } from 'lucide-react';

interface LoginPageProps {
  onNavigateToRegister: () => void;
  onNavigateToLanding?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigateToRegister, onNavigateToLanding }) => {
  const { login, quickLogin, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const success = await login(email, password);
    if (!success) {
      setError('Invalid email or password');
    }
  };

  const handleQuickLogin = async (role: 'STARTUP' | 'INVESTOR' | 'ADMIN') => {
    setError('');
    const success = await quickLogin(role);
    if (!success) {
      setError('Quick login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">OptraBidz</CardTitle>
          <CardDescription>
            Sign in to your account to access the bidding platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Quick Login Buttons for Prototype */}
          {/* <div className="mb-6">
            <div className="text-center mb-4">
              <h3 className="font-medium text-gray-900 mb-2">Quick Login for Prototype</h3>
              <p className="text-sm text-gray-600">Click any button to login directly</p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleQuickLogin('STARTUP')}
                disabled={isLoading}
                className="w-full py-3 bg-blue-50 hover:bg-blue-100 border-blue-200"
              >
                <Building className="h-5 w-5 mr-2 text-blue-600" />
                <div className="text-left">
                  <div className="font-medium text-blue-900">Login as Startup</div>
                  <div className="text-xs text-blue-600">Create listings, manage bids</div>
                </div>
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={() => handleQuickLogin('INVESTOR')}
                disabled={isLoading}
                className="w-full py-3 bg-green-50 hover:bg-green-100 border-green-200"
              >
                <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                <div className="text-left">
                  <div className="font-medium text-green-900">Login as Investor</div>
                  <div className="text-xs text-green-600">Browse listings, submit bids</div>
                </div>
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={() => handleQuickLogin('ADMIN')}
                disabled={isLoading}
                className="w-full py-3 bg-purple-50 hover:bg-purple-100 border-purple-200"
              >
                <Shield className="h-5 w-5 mr-2 text-purple-600" />
                <div className="text-left">
                  <div className="font-medium text-purple-900">Login as Admin</div>
                  <div className="text-xs text-purple-600">Manage users, oversee platform</div>
                </div>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">Or login with credentials</span>
            </div>
          </div> */}

          <form onSubmit={handleSubmit} className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-center space-y-4">
            <div className="text-sm text-gray-600">
              Demo accounts (password: password123):
            </div>
            <div className="text-xs space-y-1 text-gray-500">
              <div>Startup: startup@example.com</div>
              <div>Investor: investor@example.com</div>
              <div>Admin: admin@optrabidz.com</div>
            </div>
          </div>

          <div className="mt-6 text-center space-y-2">
            <Button variant="link" onClick={onNavigateToRegister}>
              Don't have an account? Register here
            </Button>
            {onNavigateToLanding && (
              <div>
                <Button variant="ghost" onClick={onNavigateToLanding} className="text-sm">
                  ← Back to Home
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};