import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HODDashboard({ user, dashboardData }) {
  const [stats, setStats] = useState({
    departmentStudents: 0,
    departmentTeachers: 0,
    pendingLeaves: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('HODDashboard - dashboardData:', dashboardData);
    console.log('HODDashboard - dashboardData?.stats:', dashboardData?.stats);
    
    // Set a timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      if (loading) {
        console.log('HODDashboard - Loading timeout, stopping loading');
        setLoading(false);
        setError('Dashboard data loading timeout');
      }
    }, 10000); // 10 seconds timeout
    
    if (dashboardData?.stats) {
      console.log('HODDashboard - Setting stats:', dashboardData.stats);
      setStats(dashboardData.stats);
      setLoading(false);
      setError(null);
    } else if (dashboardData) {
      // If dashboardData exists but no stats, still stop loading
      console.log('HODDashboard - No stats in dashboardData, stopping loading');
      setLoading(false);
      // Don't set error, just show dashboard with default values
    }
    
    return () => clearTimeout(timeoutId);
  }, [dashboardData, loading]);

  // Debug logging
  console.log('HODDashboard - Current state:', { loading, stats, user, dashboardData, error });

  const StatCard = ({ title, value, icon, color = 'blue', subtitle = '' }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-3 rounded-md bg-${color}-100`}>
          <svg className={`h-6 w-6 text-${color}-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
          </svg>
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  const QuickActionCard = ({ title, description, icon, color = 'blue' }) => (
    <div 
      className={`bg-white rounded-lg shadow p-6 border-l-4 border-${color}-500 hover:shadow-md transition-shadow cursor-pointer`}
      onClick={() => {
        switch (title.toLowerCase()) {
          case 'approve leaves':
            navigate('/leave-requests');
            break;
          case 'manage students':
            navigate('/students');
            break;
          case 'manage teachers':
            navigate('/teachers');
            break;

          case 'send notifications':
            navigate('/notifications');
            break;
          case 'department settings':
            navigate('/departments');
            break;
          default:
            console.log(`Clicked: ${title}`);
        }
      }}
    >
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-3 rounded-md bg-${color}-100`}>
          <svg className={`h-6 w-6 text-${color}-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
          </svg>
        </div>
        <div className="ml-4">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="text-red-600 mb-4">
          <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <p className="text-red-600 font-medium">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg shadow-lg p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {user.first_name}!</h1>
            <p className="text-indigo-100 mt-2">Head of Department | Department: {user.department || 'Computer Science Engineering'}</p>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-white bg-opacity-20 text-white rounded-lg hover:bg-opacity-30 transition-all"
          >
            Refresh Data
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Department Students"
          value={stats.department_students || 0}
          subtitle="Enrolled students"
          icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
          color="blue"
        />
        <StatCard
          title="Department Teachers"
          value={stats.department_teachers || 0}
          subtitle="Faculty members"
          icon="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          color="green"
        />
        <StatCard
          title="Pending Leaves"
          value={stats.pending_leaves || 0}
          subtitle="Awaiting approval"
          icon="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V7a2 2 0 012-2h4a2 2 0 012 2v4m-6 0v4m0 0v4a2 2 0 002 2h4a2 2 0 002-2v-4m-6 0h6"
          color="yellow"
        />

      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickActionCard
            title="Approve Leaves"
            description="Review and approve leave requests"
            icon="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V7a2 2 0 012-2h4a2 2 0 012 2v4m-6 0v4m0 0v4a2 2 0 002 2h4a2 2 0 002-2v-4m-6 0h6"
            color="yellow"
          />
          <QuickActionCard
            title="Manage Students"
            description="View and manage student records"
            icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
            color="blue"
          />
          <QuickActionCard
            title="Manage Teachers"
            description="Assign subjects and manage faculty"
            icon="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            color="green"
          />

          <QuickActionCard
            title="Send Notifications"
            description="Create department announcements"
            icon="M15 17h5l-5 5v-5zM9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M9 11h.01M12 14h.01M12 11h.01M12 8h.01M12 5h.01M15 11h.01M15 8h.01M15 5h.01M18 8h.01M18 5h.01"
            color="red"
          />
          
        </div>
      </div>

      {/* Department Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Department Overview</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Students</span>
              <span className="text-sm font-medium text-gray-900">{stats.department_students || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Teachers</span>
              <span className="text-sm font-medium text-gray-900">{stats.department_teachers || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Active Courses</span>
              <span className="text-sm font-medium text-gray-900">12</span>
            </div>

          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Approvals</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Leave Requests</p>
                <p className="text-xs text-gray-500">{stats.pending_leaves || 0} pending</p>
              </div>
              <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                {stats.pending_leaves || 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Assignment Submissions</p>
                <p className="text-xs text-gray-500">15 pending</p>
              </div>
              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                15
              </span>
            </div>
            {/* <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Student Registrations</p>
                <p className="text-xs text-gray-500">3 pending</p>
              </div>
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                3
              </span>
            </div> */}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      {dashboardData?.recent_activities && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {dashboardData.recent_activities.recent_leaves?.slice(0, 5).map((leave, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {leave.applicant?.user?.first_name} {leave.applicant?.user?.last_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {leave.leave_type} leave - {leave.status}
                  </p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {leave.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Metrics */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Department Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{stats.department_students || 0}</div>
            <div className="text-sm text-gray-500">Total Students</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{stats.department_teachers || 0}</div>
            <div className="text-sm text-gray-500">Faculty Members</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">{stats.pending_leaves || 0}</div>
            <div className="text-sm text-gray-500">Pending Approvals</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">85%</div>
            <div className="text-sm text-gray-500">Avg. Attendance</div>
          </div>
        </div>
      </div>
    </div>
  );
}
