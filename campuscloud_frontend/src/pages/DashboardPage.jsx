import { useAuth } from "../contexts/AuthContext";
import AdminDashboard from "../components/dashboards/AdminDashboard";
import HODDashboard from "../components/dashboards/HODDashboard";
import TeacherDashboard from "../components/dashboards/TeacherDashboard";
import StudentDashboard from "../components/dashboards/StudentDashboard";

export default function DashboardPage() {
  const { user, dashboardData, loading } = useAuth();

  console.log('DashboardPage - User:', user);
  console.log('DashboardPage - DashboardData:', dashboardData);
  console.log('DashboardPage - Loading:', loading);

  // Simple test render to see if component is loading
  console.log('DashboardPage - Component rendering...');

  if (loading) {
    console.log('DashboardPage - Showing loading state');
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('DashboardPage - No user, showing login prompt');
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800">Please log in to access the dashboard</h1>
        </div>
      </div>
    );
  }

  console.log('DashboardPage - User exists, role:', user.role);

  const renderDashboard = () => {
    try {
      console.log('Rendering dashboard for role:', user.role);
      
      switch (user.role) {
        case 'admin':
          console.log('Rendering AdminDashboard');
          return <AdminDashboard user={user} dashboardData={dashboardData} />;
        case 'hod':
          console.log('Rendering HODDashboard');
          return <HODDashboard user={user} dashboardData={dashboardData} />;
        case 'teacher':
          console.log('Rendering TeacherDashboard');
          return <TeacherDashboard user={user} dashboardData={dashboardData} />;
        case 'student':
          console.log('Rendering StudentDashboard');
          return <StudentDashboard user={user} dashboardData={dashboardData} />;
        default:
          console.log('Unknown role:', user.role);
          return (
            <div className="text-center p-8">
              <h1 className="text-2xl font-bold text-gray-800">Role not recognized: {user.role}</h1>
              <p className="text-gray-600 mt-2">Please contact administrator</p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Debug Info:</p>
                <p className="text-xs text-gray-400">User ID: {user.id}</p>
                <p className="text-xs text-gray-400">Username: {user.username}</p>
                <p className="text-xs text-gray-400">Role: {user.role}</p>
                <p className="text-xs text-gray-400">Dashboard Data: {dashboardData ? 'Available' : 'Not available'}</p>
              </div>
            </div>
          );
      }
    } catch (error) {
      console.error('Error rendering dashboard:', error);
      return (
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-red-800">Error Loading Dashboard</h1>
          <p className="text-gray-600 mt-2">Something went wrong while loading your dashboard.</p>
          <div className="mt-4 p-4 bg-red-50 rounded-lg">
            <p className="text-sm text-red-600">Error: {error.message}</p>
          </div>
        </div>
      );
    }
  };

  console.log('DashboardPage - About to render main layout');

  return (
    <div>
      {renderDashboard()}
    </div>
  );
}
