import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  email: string;
  role: 'STARTUP' | 'INVESTOR' | 'ADMIN';
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  name: string;
  description: string;
  industry?: string; // for Startups
  preferences?: any; // JSONB for Investors
  revenue_data?: number; // encrypted, for Startups
}

interface AuthContextType {
  user: User | null;
  getUserProfile: (userId: string) => Profile | null;
  login: (email: string, password: string) => Promise<boolean>;
  quickLogin: (role: 'STARTUP' | 'INVESTOR' | 'ADMIN') => Promise<boolean>;
  register: (email: string, password: string, name: string, description: string, role: 'STARTUP' | 'INVESTOR', industry?: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Mock data for demonstration
const mockUsers: User[] = [
  {
    id: '1',
    email: 'startup@example.com',
    role: 'STARTUP',
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    email: 'investor@example.com',
    role: 'INVESTOR',
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    email: 'admin@optrabidz.com',
    role: 'ADMIN',
    created_at: '2024-01-01T00:00:00Z'
  }
];

const mockProfiles: Profile[] = [
  {
    id: 'profile1',
    user_id: '1',
    name: 'TechStart Solutions',
    description: 'AI-powered fintech startup',
    industry: 'Technology',
    revenue_data: 2500000
  },
  {
    id: 'profile2',
    user_id: '2',
    name: 'Raj Ventures',
    description: 'Early-stage technology investor',
    preferences: { industries: ['Technology', 'Healthcare'], minAmount: 1000000 }
  },
  {
    id: 'profile3',
    user_id: '3',
    name: 'Admin User',
    description: 'Platform Administrator'
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem('optrabidz-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const getUserProfile = (userId: string): Profile | null => {
    return mockProfiles.find(profile => profile.user_id === userId) || null;
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Mock authentication - in real app, this would call an API
    const foundUser = mockUsers.find(u => u.email === email);
    
    if (foundUser && password === 'password123') {
      setUser(foundUser);
      localStorage.setItem('optrabidz-user', JSON.stringify(foundUser));
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const quickLogin = async (role: 'STARTUP' | 'INVESTOR' | 'ADMIN'): Promise<boolean> => {
    setIsLoading(true);
    
    // Find the mock user for the specified role
    const foundUser = mockUsers.find(u => u.role === role);
    
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('optrabidz-user', JSON.stringify(foundUser));
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const register = async (email: string, password: string, name: string, description: string, role: 'STARTUP' | 'INVESTOR', industry?: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Mock API call - in real app, this would create a user and profile in the database
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newUserId = Date.now().toString();
    const newUser: User = {
      id: newUserId,
      email,
      role,
      created_at: new Date().toISOString()
    };

    const newProfile: Profile = {
      id: `profile_${newUserId}`,
      user_id: newUserId,
      name,
      description,
      industry: role === 'STARTUP' ? (industry || '') : undefined,
      preferences: role === 'INVESTOR' ? {} : undefined
    };
    
    // Add to mock data
    mockUsers.push(newUser);
    mockProfiles.push(newProfile);
    
    setUser(newUser);
    localStorage.setItem('optrabidz-user', JSON.stringify(newUser));
    setIsLoading(false);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('optrabidz-user');
  };

  return (
    <AuthContext.Provider value={{ user, getUserProfile, login, quickLogin, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};