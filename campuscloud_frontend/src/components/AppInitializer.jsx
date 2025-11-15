import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AppInitializer({ children }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Safely destructure with defaults
  const { user, dashboardData, loading } = auth || { user: null, dashboardData: null, loading: true };

  useEffect(() => {
    // If we're not on login/signup page and there's no user, redirect to login
    if (!user && !loading && !['/login', '/signup'].includes(location.pathname)) {
      navigate('/login');
    }
    
    // If we're on login/signup page and user is authenticated, redirect to dashboard
    if (user && dashboardData && ['/login', '/signup'].includes(location.pathname)) {
      navigate('/dashboard');
    }
  }, [user, dashboardData, loading, location.pathname, navigate]);

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return children;
}
