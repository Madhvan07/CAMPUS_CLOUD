import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminSystemStats } from '../../services/api';

export default function AdminDashboard({ user, dashboardData }) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalDepartments: 0,
    totalCourses: 0,
    totalSubjects: 0,
    totalAssignments: 0,
    totalMessages: 0,
    totalHods: 0,
    pendingLeaves: 0,
    recentActivities: {
      newUsersThisWeek: 0,
      newAssignmentsThisWeek: 0,
      newMessagesThisWeek: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSystemStats();
  }, []);

  const fetchSystemStats = async () => {
    try {
      const data = await getAdminSystemStats();
      setStats({
        totalUsers: data.total_users || 0,
        totalStudents: data.total_students || 0,
        totalTeachers: data.total_teachers || 0,
        totalDepartments: data.total_departments || 0,
        totalCourses: data.total_courses || 0,
        totalSubjects: data.total_subjects || 0,
        totalAssignments: data.total_assignments || 0,
        totalMessages: data.total_messages || 0,
        totalHods: data.total_hods || 0,
        pendingLeaves: data.pending_leaves || 0,
        recentActivities: {
          newUsersThisWeek: data.recent_activities?.new_users_this_week || 0,
          newAssignmentsThisWeek: data.recent_activities?.new_assignments_this_week || 0,
          newMessagesThisWeek: data.recent_activities?.new_messages_this_week || 0
        }
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching system stats:', error);
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color = 'blue' }) => (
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
        </div>
      </div>
    </div>
  );

  const QuickActionCard = ({ title, description, icon, href, color = 'blue' }) => (
    <div 
      className={`bg-white rounded-lg shadow p-6 border-l-4 border-${color}-500 hover:shadow-md transition-shadow cursor-pointer`}
      onClick={() => {
        if (href) {
          navigate(href);
        } else {
          // Default navigation based on title
          switch (title.toLowerCase()) {
            case 'manage users':
              navigate('/users');
              break;
            case 'department settings':
              navigate('/departments');
              break;
            case 'system statistics':
              navigate('/stats');
              break;
            case 'leave approvals':
              navigate('/leave-requests');
              break;
            case 'send notifications':
              navigate('/notifications');
              break;
            case 'generate reports':
              navigate('/reports');
              break;
            default:
              console.log(`Clicked: ${title}`);
          }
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
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold">Welcome back, {user.first_name}!</h1>
        <p className="text-blue-100 mt-2">Here's what's happening in your campus today.</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
          color="blue"
        />
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
          color="green"
        />
        <StatCard
          title="Total Teachers"
          value={stats.totalTeachers}
          icon="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          color="purple"
        />
        <StatCard
          title="Departments"
          value={stats.totalDepartments}
          icon="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2-2H3a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z"
          color="indigo"
        />
      </div>

      {/* Secondary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Courses"
          value={stats.totalCourses}
          icon="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          color="yellow"
        />
        <StatCard
          title="Total Assignments"
          value={stats.totalAssignments}
          icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          color="red"
        />
        <StatCard
          title="Total Messages"
          value={stats.totalMessages}
          icon="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          color="teal"
        />
        <StatCard
          title="Pending Leaves"
          value={stats.pendingLeaves}
          icon="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V7a2 2 0 012-2h4a2 2 0 012 2v4m-6 0v4m0 0v4a2 2 0 002 2h4a2 2 0 002-2v-4m-6 0h6"
          color="orange"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickActionCard
            title="Manage Users"
            description="Add, edit, or remove users from the system"
            icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
            color="blue"
          />
          <QuickActionCard
            title="Department Settings"
            description="Configure departments and assign HODs"
            icon="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2-2H3a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z"
            color="green"
          />
          <QuickActionCard
            title="System Statistics"
            description="View comprehensive system analytics"
            icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            color="purple"
          />
          <QuickActionCard
            title="Leave Approvals"
            description="Review and approve leave requests"
            icon="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V7a2 2 0 012-2h4a2 2 0 012 2v4m-6 0v4m0 0v4a2 2 0 002 2h4a2 2 0 002-2v-4m-6 0h6"
            color="yellow"
          />
          <QuickActionCard
            title="Send Notifications"
            description="Create announcements for the campus"
            icon="M15 17h5l-5 5v-5zM9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M9 11h.01M12 14h.01M12 11h.01M12 8h.01M12 5h.01M15 11h.01M15 8h.01M15 5h.01M18 8h.01M18 5h.01"
            color="red"
          />
          <QuickActionCard
            title="Generate Reports"
            description="Create comprehensive system reports"
            icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            color="indigo"
          />
        </div>
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activities (This Week)</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">New Users</span>
              <span className="text-sm font-medium text-gray-900">{stats.recentActivities.newUsersThisWeek}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">New Assignments</span>
              <span className="text-sm font-medium text-gray-900">{stats.recentActivities.newAssignmentsThisWeek}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">New Messages</span>
              <span className="text-sm font-medium text-gray-900">{stats.recentActivities.newMessagesThisWeek}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">System Health</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Database Status</span>
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Healthy</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">API Response Time</span>
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Fast</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Active Users</span>
              <span className="text-sm font-medium text-gray-900">{stats.totalUsers}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">System Alerts</span>
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">None</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
