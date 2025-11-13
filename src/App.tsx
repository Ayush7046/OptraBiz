import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { NavBar } from './components/NavBar';
import { StartupDashboard } from './components/dashboard/StartupDashboard';
import { InvestorDashboard } from './components/dashboard/InvestorDashboard';
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { CreateListing } from './components/listings/CreateListing';
import { BrowseListings } from './components/listings/BrowseListings';
import { MyListings } from './components/listings/MyListings';
import { EditListing } from './components/listings/EditListing';
import { ReceivedBids } from './components/bids/ReceivedBids';
import { MyBids } from './components/bids/MyBids';

import { ProfilePage } from './components/profile/ProfilePage';
import { ManageUsers } from './components/admin/ManageUsers';
import { ManageListings } from './components/admin/ManageListings';

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState('landing');
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'landing'>('landing');
  const [selectedRole, setSelectedRole] = useState<'STARTUP' | 'INVESTOR' | null>(null);
  const [pageData, setPageData] = useState<any>(null);

  // Set current page to dashboard when user logs in - must be called before any early returns
  React.useEffect(() => {
    if (user && (currentPage === 'landing' || authMode !== 'landing')) {
      setCurrentPage('dashboard');
      setAuthMode('landing');
    }
  }, [user, currentPage, authMode]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600">Loading OptraBidz...</p>
        </div>
      </div>
    );
  }

  // Show landing/auth pages if user is not logged in
  if (!user) {
    if (authMode === 'landing') {
      return (
        <LandingPage 
          onNavigateToAuth={(mode, role) => {
            setAuthMode(mode);
            if (role) setSelectedRole(role);
          }} 
        />
      );
    } else if (authMode === 'login') {
      return (
        <LoginPage 
          onNavigateToRegister={() => setAuthMode('register')}
          onNavigateToLanding={() => setAuthMode('landing')}
        />
      );
    } else {
      return (
        <RegisterPage 
          onNavigateToLogin={() => setAuthMode('login')}
          onNavigateToLanding={() => setAuthMode('landing')}
          preSelectedRole={selectedRole}
        />
      );
    }
  }

  // Navigation handler that can accept additional data
  const handleNavigation = (page: string, data?: any) => {
    setCurrentPage(page);
    setPageData(data);
  };

  // Get the appropriate dashboard based on user role
  const getDashboardComponent = () => {
    if (currentPage === 'dashboard') {
      switch (user.role) {
        case 'STARTUP':
          return <StartupDashboard onNavigate={handleNavigation} />;
        case 'INVESTOR':
          return <InvestorDashboard onNavigate={handleNavigation} />;
        case 'ADMIN':
          return <AdminDashboard onNavigate={handleNavigation} />;
        default:
          return <div>Invalid user role</div>;
      }
    }

    // Handle other pages based on user role and current page
    switch (currentPage) {
      case 'create-listing':
        return user.role === 'STARTUP' ? <CreateListing onNavigate={handleNavigation} /> : <div>Access Denied</div>;
      
      case 'edit-listing':
        return user.role === 'STARTUP' ? <EditListing onNavigate={handleNavigation} listingId={pageData?.listingId} /> : <div>Access Denied</div>;
      
      case 'browse-listings':
        return user.role === 'INVESTOR' ? <BrowseListings onNavigate={handleNavigation} /> : <div>Access Denied</div>;
      
      case 'my-listings':
        return user.role === 'STARTUP' ? <MyListings onNavigate={handleNavigation} /> : <div>Access Denied</div>;
      
      case 'received-bids':
        return user.role === 'STARTUP' ? <ReceivedBids onNavigate={handleNavigation} /> : <div>Access Denied</div>;
      
      case 'my-bids':
        return user.role === 'INVESTOR' ? <MyBids onNavigate={handleNavigation} /> : <div>Access Denied</div>;
      

      

      
      case 'manage-users':
        return user.role === 'ADMIN' ? <ManageUsers onNavigate={handleNavigation} /> : <div>Access Denied</div>;
      
      case 'manage-listings':
        return user.role === 'ADMIN' ? <ManageListings onNavigate={handleNavigation} /> : <div>Access Denied</div>;
      

      
      case 'profile':
        return <ProfilePage onNavigate={handleNavigation} />;
      
      default:
        // If page doesn't exist, redirect to dashboard
        setCurrentPage('dashboard');
        switch (user.role) {
          case 'STARTUP':
            return <StartupDashboard onNavigate={handleNavigation} />;
          case 'INVESTOR':
            return <InvestorDashboard onNavigate={handleNavigation} />;
          case 'ADMIN':
            return <AdminDashboard onNavigate={handleNavigation} />;
          default:
            return <div>Invalid user role</div>;
        }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar currentPage={currentPage} onNavigate={handleNavigation} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {getDashboardComponent()}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}