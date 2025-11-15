import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, getDashboardData } from '../services/api';

// Create context with default value
const AuthContext = createContext({
  user: null,
  dashboardData: null,
  loading: false,
  login: () => {},
  logout: () => {},
  updateDashboardData: () => {}
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true); // Start with loading true
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing token on app load
    const token = localStorage.getItem('token');
    console.log('AuthContext useEffect - Token exists:', !!token);
    if (token) {
      // Validate token and get user data
      fetchDashboardData();
    } else {
      // No token, set loading to false
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    console.log('AuthContext login - Starting login for:', username);
    setLoading(true);
    try {
      const response = await loginUser(username, password);
      console.log('AuthContext login - Login response:', response);
      
      const userData = {
        ...response.user,
        token: response.access,
        refreshToken: response.refresh
      };
      
      console.log('AuthContext login - Setting user data:', userData);
      setUser(userData);
      localStorage.setItem('token', response.access);
      localStorage.setItem('refreshToken', response.refresh);
      
      // Fetch dashboard data after login
      console.log('AuthContext login - Fetching dashboard data...');
      await fetchDashboardData();
      
      console.log('AuthContext login - Navigating to dashboard');
      navigate('/dashboard');
    } catch (error) {
      console.error('AuthContext login - Login failed:', error);
      setLoading(false);
      throw error;
    }
  };

  const logout = () => {
    console.log('AuthContext logout - Logging out user');
    setUser(null);
    setDashboardData(null);
    setLoading(false);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const fetchDashboardData = async () => {
    console.log('AuthContext fetchDashboardData - Starting...');
    console.log('AuthContext fetchDashboardData - User:', user);
    console.log('AuthContext fetchDashboardData - Token exists:', !!localStorage.getItem('token'));
    
    try {
      const data = await getDashboardData();
      console.log('AuthContext fetchDashboardData - Success:', data);
      console.log('AuthContext fetchDashboardData - Stats:', data?.stats);
      console.log('AuthContext fetchDashboardData - User:', data?.user);
      setDashboardData(data);
      setLoading(false);
    } catch (error) {
      console.error('AuthContext fetchDashboardData - Failed:', error);
      console.error('AuthContext fetchDashboardData - Error details:', error.response?.data);
      console.error('AuthContext fetchDashboardData - Error status:', error.response?.status);
      console.error('AuthContext fetchDashboardData - Error message:', error.message);
      console.error('AuthContext fetchDashboardData - Full error object:', error);
      
      // If token is invalid, logout
      if (error.response?.status === 401) {
        console.log('AuthContext fetchDashboardData - 401 error, logging out');
        logout();
      } else {
        // For other errors, still set dashboardData to null to prevent infinite loading
        console.log('AuthContext fetchDashboardData - Setting dashboardData to null due to error');
        setDashboardData(null);
        setLoading(false);
      }
    }
  };

  const updateDashboardData = () => {
    fetchDashboardData();
  };

  console.log('AuthContext render - Current state:', {
    user: user ? { id: user.id, username: user.username, role: user.role } : null,
    dashboardData: dashboardData ? 'exists' : null,
    loading
  });

  const contextValue = {
    user, 
    dashboardData, 
    loading, 
    login, 
    logout, 
    updateDashboardData 
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
