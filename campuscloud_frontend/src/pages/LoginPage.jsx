import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, loading } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    try {
      await login(username, password);
    } catch (error) {
      console.error("Login Failed:", error);
      if (error.detail) {
        setError(error.detail);
      } else if (error.non_field_errors) {
        setError(error.non_field_errors[0]);
      } else {
        setError("Invalid credentials. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Enhanced Background with multiple layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900"></div>
      
      {/* Educational Pattern Background */}
      <div className="absolute inset-0 opacity-20">
        {/* Pencils */}
        <div className="absolute top-20 left-20 transform rotate-12">
          <svg width="40" height="120" viewBox="0 0 40 120" fill="none">
            <rect x="8" y="0" width="24" height="100" fill="#3B82F6" rx="2"/>
            <rect x="10" y="2" width="20" height="96" fill="#1E40AF" rx="1"/>
            <polygon points="16,100 24,100 20,120" fill="#EF4444"/>
            <rect x="18" y="102" width="4" height="16" fill="#DC2626"/>
          </svg>
        </div>
        <div className="absolute top-40 right-32 transform -rotate-6">
          <svg width="35" height="100" viewBox="0 0 35 100" fill="none">
            <rect x="7" y="0" width="21" height="85" fill="#8B5CF6" rx="2"/>
            <rect x="9" y="2" width="17" height="81" fill="#7C3AED" rx="1"/>
            <polygon points="14,85 22,85 18,100" fill="#EF4444"/>
            <rect x="16" y="87" width="4" height="12" fill="#DC2626"/>
          </svg>
        </div>
        <div className="absolute bottom-40 left-10 transform rotate-45">
          <svg width="30" height="90" viewBox="0 0 30 90" fill="none">
            <rect x="6" y="0" width="18" height="75" fill="#10B981" rx="2"/>
            <rect x="8" y="2" width="14" height="71" fill="#059669" rx="1"/>
            <polygon points="12,75 18,75 15,90" fill="#EF4444"/>
            <rect x="13" y="77" width="4" height="12" fill="#DC2626"/>
          </svg>
        </div>
        
        {/* Charts and Graphs */}
        <div className="absolute bottom-32 left-1/3 transform rotate-3">
          <svg width="80" height="60" viewBox="0 0 80 60" fill="none">
            <rect x="10" y="10" width="60" height="40" fill="#10B981" opacity="0.3" rx="4"/>
            <rect x="15" y="35" width="8" height="10" fill="#10B981"/>
            <rect x="28" y="25" width="8" height="20" fill="#10B981"/>
            <rect x="41" y="15" width="8" height="30" fill="#10B981"/>
            <rect x="54" y="20" width="8" height="25" fill="#10B981"/>
            <rect x="67" y="30" width="8" height="15" fill="#10B981"/>
          </svg>
        </div>
        
        {/* Bar Chart */}
        <div className="absolute top-1/2 right-1/4 transform -rotate-12">
          <svg width="70" height="50" viewBox="0 0 70 50" fill="none">
            <rect x="5" y="5" width="60" height="40" fill="#F59E0B" opacity="0.2" rx="3"/>
            <rect x="10" y="30" width="6" height="10" fill="#F59E0B"/>
            <rect x="20" y="20" width="6" height="20" fill="#F59E0B"/>
            <rect x="30" y="15" width="6" height="25" fill="#F59E0B"/>
            <rect x="40" y="25" width="6" height="15" fill="#F59E0B"/>
            <rect x="50" y="10" width="6" height="30" fill="#F59E0B"/>
            <rect x="60" y="35" width="6" height="5" fill="#F59E0B"/>
          </svg>
        </div>
        
        {/* Calculator */}
        <div className="absolute top-1/3 right-20 transform rotate-12">
          <svg width="60" height="80" viewBox="0 0 60 80" fill="none">
            <rect x="5" y="5" width="50" height="70" fill="#6B7280" rx="4"/>
            <rect x="8" y="8" width="44" height="20" fill="#1F2937"/>
            <rect x="10" y="10" width="40" height="16" fill="#10B981"/>
            <rect x="12" y="35" width="8" height="8" fill="#F59E0B" rx="1"/>
            <rect x="25" y="35" width="8" height="8" fill="#F59E0B" rx="1"/>
            <rect x="38" y="35" width="8" height="8" fill="#F59E0B" rx="1"/>
            <rect x="12" y="48" width="8" height="8" fill="#F59E0B" rx="1"/>
            <rect x="25" y="48" width="8" height="8" fill="#F59E0B" rx="1"/>
            <rect x="38" y="48" width="8" height="8" fill="#F59E0B" rx="1"/>
            <rect x="12" y="61" width="8" height="8" fill="#F59E0B" rx="1"/>
            <rect x="25" y="61" width="8" height="8" fill="#F59E0B" rx="1"/>
            <rect x="38" y="61" width="8" height="8" fill="#F59E0B" rx="1"/>
          </svg>
        </div>
        
        {/* Books */}
        <div className="absolute bottom-20 right-1/4 transform -rotate-6">
          <svg width="70" height="50" viewBox="0 0 70 50" fill="none">
            <rect x="5" y="10" width="15" height="35" fill="#3B82F6" rx="2"/>
            <rect x="7" y="12" width="11" height="31" fill="#1E40AF"/>
            <rect x="20" y="8" width="15" height="37" fill="#8B5CF6" rx="2"/>
            <rect x="22" y="10" width="11" height="33" fill="#7C3AED"/>
            <rect x="35" y="12" width="15" height="33" fill="#10B981" rx="2"/>
            <rect x="37" y="14" width="11" height="29" fill="#059669"/>
            <rect x="50" y="15" width="15" height="30" fill="#F59E0B" rx="2"/>
            <rect x="52" y="17" width="11" height="26" fill="#D97706"/>
          </svg>
        </div>
        
        {/* Graduation Cap */}
        <div className="absolute top-1/4 left-1/4 transform rotate-6">
          <svg width="60" height="40" viewBox="0 0 60 40" fill="none">
            <path d="M10 20 L30 10 L50 20 L30 30 Z" fill="#3B82F6"/>
            <rect x="28" y="30" width="4" height="8" fill="#1E40AF"/>
            <path d="M5 28 L55 28" stroke="#6B7280" strokeWidth="2"/>
            <circle cx="30" cy="15" r="2" fill="#F59E0B"/>
          </svg>
        </div>
        
        {/* Ruler */}
        <div className="absolute bottom-1/3 left-20 transform -rotate-12">
          <svg width="100" height="20" viewBox="0 0 100 20" fill="none">
            <rect x="5" y="5" width="90" height="10" fill="#6B7280" rx="2"/>
            <rect x="7" y="7" width="86" height="6" fill="#9CA3AF"/>
            <line x1="10" y1="7" x2="10" y2="13" stroke="#374151" strokeWidth="1"/>
            <line x1="20" y1="7" x2="20" y2="13" stroke="#374151" strokeWidth="1"/>
            <line x1="30" y1="7" x2="30" y2="13" stroke="#374151" strokeWidth="1"/>
            <line x1="40" y1="7" x2="40" y2="13" stroke="#374151" strokeWidth="1"/>
            <line x1="50" y1="7" x2="50" y2="13" stroke="#374151" strokeWidth="1"/>
            <line x1="60" y1="7" x2="60" y2="13" stroke="#374151" strokeWidth="1"/>
            <line x1="70" y1="7" x2="70" y2="13" stroke="#374151" strokeWidth="1"/>
            <line x1="80" y1="7" x2="80" y2="13" stroke="#374151" strokeWidth="1"/>
            <line x1="90" y1="7" x2="90" y2="13" stroke="#374151" strokeWidth="1"/>
          </svg>
        </div>
        
        {/* Microscope */}
        <div className="absolute top-1/3 left-1/3 transform rotate-15">
          <svg width="50" height="70" viewBox="0 0 50 70" fill="none">
            <rect x="20" y="10" width="10" height="40" fill="#6B7280"/>
            <circle cx="25" cy="20" r="8" fill="#1F2937"/>
            <rect x="15" y="50" width="20" height="5" fill="#374151"/>
            <rect x="10" y="55" width="30" height="3" fill="#6B7280"/>
            <circle cx="25" cy="25" r="3" fill="#10B981"/>
            <rect x="23" y="30" width="4" height="15" fill="#6B7280"/>
          </svg>
        </div>
        
        {/* Test Tubes */}
        <div className="absolute bottom-1/4 right-1/3 transform -rotate-8">
          <svg width="60" height="40" viewBox="0 0 60 40" fill="none">
            <rect x="5" y="5" width="8" height="30" fill="#3B82F6" rx="4"/>
            <rect x="6" y="6" width="6" height="28" fill="#1E40AF" rx="3"/>
            <rect x="20" y="8" width="8" height="27" fill="#8B5CF6" rx="4"/>
            <rect x="21" y="9" width="6" height="25" fill="#7C3AED" rx="3"/>
            <rect x="35" y="10" width="8" height="25" fill="#10B981" rx="4"/>
            <rect x="36" y="11" width="6" height="23" fill="#059669" rx="3"/>
            <rect x="50" y="12" width="8" height="23" fill="#F59E0B" rx="4"/>
            <rect x="51" y="13" width="6" height="21" fill="#D97706" rx="3"/>
          </svg>
        </div>
        
        {/* Compass */}
        <div className="absolute top-1/2 left-1/4 transform rotate-25">
          <svg width="50" height="50" viewBox="0 0 50 50" fill="none">
            <circle cx="25" cy="25" r="20" fill="#6B7280" opacity="0.3"/>
            <circle cx="25" cy="25" r="18" fill="#9CA3AF" opacity="0.5"/>
            <path d="M25 5 L27 25 L25 45 L23 25 Z" fill="#3B82F6"/>
            <path d="M5 25 L25 27 L45 25 L25 23 Z" fill="#8B5CF6"/>
            <circle cx="25" cy="25" r="3" fill="#1F2937"/>
            <text x="25" y="12" textAnchor="middle" fill="#374151" fontSize="8">N</text>
            <text x="25" y="42" textAnchor="middle" fill="#374151" fontSize="8">S</text>
            <text x="8" y="27" textAnchor="middle" fill="#374151" fontSize="8">W</text>
            <text x="42" y="27" textAnchor="middle" fill="#374151" fontSize="8">E</text>
          </svg>
        </div>
        
        {/* Protractor */}
        <div className="absolute bottom-1/3 right-1/4 transform -rotate-20">
          <svg width="60" height="40" viewBox="0 0 60 40" fill="none">
            <path d="M10 30 A20 20 0 0 1 50 30 L50 35 L10 35 Z" fill="#6B7280" opacity="0.3"/>
            <path d="M10 30 A20 20 0 0 1 50 30" stroke="#374151" strokeWidth="1" fill="none"/>
            <line x1="30" y1="30" x2="30" y2="10" stroke="#374151" strokeWidth="1"/>
            <line x1="15" y1="30" x2="15" y2="15" stroke="#374151" strokeWidth="1"/>
            <line x1="45" y1="30" x2="45" y2="15" stroke="#374151" strokeWidth="1"/>
            <text x="30" y="8" textAnchor="middle" fill="#374151" fontSize="6">90°</text>
            <text x="15" y="13" textAnchor="middle" fill="#374151" fontSize="6">45°</text>
            <text x="45" y="13" textAnchor="middle" fill="#374151" fontSize="6">135°</text>
          </svg>
        </div>
        
        {/* Globe */}
        <div className="absolute top-1/4 right-1/3 transform rotate-10">
          <svg width="50" height="50" viewBox="0 0 50 50" fill="none">
            <circle cx="25" cy="25" r="20" fill="#3B82F6" opacity="0.3"/>
            <circle cx="25" cy="25" r="18" fill="#1E40AF" opacity="0.5"/>
            <path d="M5 25 A20 20 0 0 1 45 25" stroke="#10B981" strokeWidth="1" fill="none"/>
            <path d="M25 5 A20 20 0 0 1 25 45" stroke="#10B981" strokeWidth="1" fill="none"/>
            <circle cx="15" cy="20" r="2" fill="#F59E0B"/>
            <circle cx="35" cy="30" r="2" fill="#F59E0B"/>
            <circle cx="30" cy="15" r="2" fill="#F59E0B"/>
            <rect x="20" y="40" width="10" height="5" fill="#6B7280" rx="2"/>
          </svg>
        </div>
        
        {/* Periodic Table Element */}
        <div className="absolute bottom-1/4 left-1/3 transform rotate-5">
          <svg width="40" height="50" viewBox="0 0 40 50" fill="none">
            <rect x="5" y="5" width="30" height="40" fill="#F59E0B" rx="3"/>
            <rect x="7" y="7" width="26" height="36" fill="#D97706" rx="2"/>
            <text x="20" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">H</text>
            <text x="20" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="6">1</text>
            <text x="20" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="5">1.008</text>
          </svg>
        </div>
        
        {/* DNA Helix */}
        <div className="absolute top-1/2 left-1/2 transform rotate-30">
          <svg width="40" height="60" viewBox="0 0 40 60" fill="none">
            <path d="M10 5 Q20 15 10 25 Q20 35 10 45 Q20 55 10 60" stroke="#8B5CF6" strokeWidth="2" fill="none"/>
            <path d="M30 5 Q20 15 30 25 Q20 35 30 45 Q20 55 30 60" stroke="#3B82F6" strokeWidth="2" fill="none"/>
            <line x1="10" y1="10" x2="30" y2="10" stroke="#10B981" strokeWidth="1"/>
            <line x1="10" y1="20" x2="30" y2="20" stroke="#10B981" strokeWidth="1"/>
            <line x1="10" y1="30" x2="30" y2="30" stroke="#10B981" strokeWidth="1"/>
            <line x1="10" y1="40" x2="30" y2="40" stroke="#10B981" strokeWidth="1"/>
            <line x1="10" y1="50" x2="30" y2="50" stroke="#10B981" strokeWidth="1"/>
          </svg>
        </div>
        
        {/* Mathematical Symbols */}
        <div className="absolute top-1/3 right-1/4 transform rotate-45">
          <svg width="60" height="40" viewBox="0 0 60 40" fill="none">
            <text x="10" y="20" fill="#3B82F6" fontSize="16" fontWeight="bold">∫</text>
            <text x="25" y="25" fill="#8B5CF6" fontSize="14" fontWeight="bold">∑</text>
            <text x="40" y="20" fill="#10B981" fontSize="16" fontWeight="bold">π</text>
            <text x="15" y="35" fill="#F59E0B" fontSize="12" fontWeight="bold">∞</text>
            <text x="35" y="35" fill="#EF4444" fontSize="14" fontWeight="bold">√</text>
          </svg>
        </div>
      </div>
      
      {/* Animated floating elements */}
      <div className="absolute inset-0 opacity-15">
        <div className="absolute top-10 left-10 w-32 h-32 bg-blue-400 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-indigo-400 rounded-full blur-xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-purple-400 rounded-full blur-xl animate-pulse delay-2000"></div>
        <div className="absolute bottom-40 right-1/3 w-20 h-20 bg-cyan-400 rounded-full blur-xl animate-pulse delay-3000"></div>
      </div>
      
      {/* Geometric pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>
      
      {/* Main content */}
      <div className="relative z-10 bg-white/95 backdrop-blur-sm p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/20">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">Campus Cloud</h2>
          <p className="text-gray-600">Your Digital Learning Hub</p>
        </div>
        
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter your username"
                disabled={loading}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter your password"
                disabled={loading}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-blue-400 disabled:to-indigo-400 text-white py-3 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 disabled:transform-none shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing In...
              </div>
            ) : (
              "Sign In"
            )}
          </button>
        </form>
        
        {/* <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <button
              onClick={() => navigate('/signup')}
              className="text-blue-600 hover:text-blue-700 font-semibold transition-colors duration-200"
            >
              Sign up here
            </button>
          </p>
        </div> */}
        
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>© 2025 Campus Cloud. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
