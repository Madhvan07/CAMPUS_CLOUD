import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLeaveBalance, getStudentAssignments, getStudentMessages } from '../../services/api';

export default function StudentDashboard({ user, dashboardData }) {
  const [stats, setStats] = useState({
    attendance_percentage: 0,
    pending_assignments: 0,
    unread_messages: 0,
    leave_balance: { sick: 0, casual: 0, annual: 0, emergency: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  console.log('StudentDashboard - User:', user);
  console.log('StudentDashboard - DashboardData:', dashboardData);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      console.log('StudentDashboard - Fetching real dashboard data...');
      
      // Fetch data from multiple APIs
      const [assignmentsData, leaveBalanceData, messagesData] = await Promise.all([
        getStudentAssignments().catch(err => {
          console.error('Error fetching assignments:', err);
          return [];
        }),
        getLeaveBalance().catch(err => {
          console.error('Error fetching leave balance:', err);
          return { sick: 0, casual: 0, annual: 0, emergency: 0 };
        }),
        getStudentMessages().catch(err => {
          console.error('Error fetching messages:', err);
          return [];
        })
      ]);

      console.log('StudentDashboard - Assignments data:', assignmentsData);
      console.log('StudentDashboard - Leave balance data:', leaveBalanceData);
      console.log('StudentDashboard - Messages data:', messagesData);

      // Calculate pending assignments (assignments not submitted and not overdue)
      const now = new Date();
      const pendingAssignments = assignmentsData.filter(assignment => {
        const dueDate = new Date(assignment.due_date);
        return dueDate > now && !assignment.submission;
      });

      // Calculate unread messages
      const unreadMessages = messagesData.filter(message => !message.is_read);

      // Update stats with real data
      const newStats = {
        attendance_percentage: 0, // Not implemented yet
        pending_assignments: pendingAssignments.length,
        unread_messages: unreadMessages.length,
        leave_balance: leaveBalanceData
      };

      console.log('StudentDashboard - Setting new stats:', newStats);
      setStats(newStats);
      setError(null);
    } catch (err) {
      console.error('Error in StudentDashboard fetchDashboardData:', err);
      setError(err.message);
      
      // Fallback to dashboardData if available
      if (dashboardData?.stats) {
        console.log('StudentDashboard - Using fallback dashboard data');
        setStats(dashboardData.stats);
      }
    } finally {
      setLoading(false);
    }
  };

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

  const LeaveBalanceCard = ({ type, balance, color = 'blue' }) => (
    <div className={`bg-white rounded-lg shadow p-4 border-l-4 border-${color}-500`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-900 capitalize">{type} Leave</p>
          <p className="text-2xl font-bold text-gray-900">{balance}</p>
        </div>
        <div className={`p-2 rounded-full bg-${color}-100`}>
          <svg className={`h-5 w-5 text-${color}-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V7a2 2 0 012-2h4a2 2 0 012 2v4m-6 0v4m0 0v4a2 2 0 002 2h4a2 2 0 002-2v-4m-6 0h6" />
          </svg>
        </div>
      </div>
    </div>
  );

  const QuickActionCard = ({ title, description, icon, color = 'blue' }) => (
    <div 
      className={`bg-${color}-50 rounded-lg p-4 hover:bg-${color}-100 transition-colors cursor-pointer`}
      onClick={() => {
        switch (title.toLowerCase()) {
          case 'apply for leave':
            navigate('/leave-requests');
            break;
          case 'view assignments':
            navigate('/assignments');
            break;
          case 'send message':
            navigate('/messages');
            break;

          case 'my courses':
            navigate('/courses');
            break;
          case 'notifications':
            navigate('/notifications');
            break;
          default:
            console.log(`Clicked: ${title}`);
        }
      }}
    >
      <div className="flex items-center">
        <div className={`p-2 bg-${color}-100 rounded-lg`}>
          <svg className={`h-6 w-6 text-${color}-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
          </svg>
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-gray-900">{title}</h3>
          <p className="text-xs text-gray-500">{description}</p>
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

  if (error) {
    return (
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold text-red-800">Error Loading Student Dashboard</h1>
        <p className="text-gray-600 mt-2">Something went wrong while loading your dashboard.</p>
        <div className="mt-4 p-4 bg-red-50 rounded-lg">
          <p className="text-sm text-red-600">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-lg shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold">Welcome, {user.first_name || user.username}!</h1>
        <p className="text-green-100 mt-2">Student ID: {user.student_id || 'N/A'} | Semester: {user.semester || 'N/A'}</p>
      </div>

      {/* Main Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <StatCard
          title="Pending Assignments"
          value={stats.pending_assignments || 0}
          subtitle="Due soon"
          icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          color="yellow"
        />
        <StatCard
          title="Unread Messages"
          value={stats.unread_messages || 0}
          subtitle="From teachers"
          icon="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          color="blue"
        />
      </div>

      {/* Leave Balance */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Leave Balance</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <LeaveBalanceCard type="Sick" balance={stats.leave_balance?.sick || 0} color="red" />
          <LeaveBalanceCard type="Casual" balance={stats.leave_balance?.casual || 0} color="blue" />
          <LeaveBalanceCard type="Annual" balance={stats.leave_balance?.annual || 0} color="green" />
          <LeaveBalanceCard type="Emergency" balance={stats.leave_balance?.emergency || 0} color="yellow" />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickActionCard
            title="Apply for Leave"
            description="Submit leave request"
            icon="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V7a2 2 0 012-2h4a2 2 0 012 2v4m-6 0v4m0 0v4a2 2 0 002 2h4a2 2 0 002-2v-4m-6 0h6"
            color="blue"
          />
          <QuickActionCard
            title="View Assignments"
            description="Check due dates"
            icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            color="green"
          />
          <QuickActionCard
            title="Send Message"
            description="Contact teachers"
            icon="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            color="purple"
          />

          <QuickActionCard
            title="My Courses"
            description="View enrolled courses"
            icon="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            color="indigo"
          />
          <QuickActionCard
            title="Notifications"
            description="View announcements"
            icon="M15 17h5l-5 5v-5zM9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M9 11h.01M12 14h.01M12 11h.01M12 8h.01M12 5h.01M15 11h.01M15 8h.01M15 5h.01M18 8h.01M18 5h.01"
            color="red"
          />
        </div>
      </div>

      {/* Recent Activity */}
      {dashboardData?.recent_activities && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-4">

          </div>
        </div>
      )}

      {/* Academic Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Academic Progress</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Current Semester</span>
              <span className="text-sm font-medium text-gray-900">{user.semester || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Batch Year</span>
              <span className="text-sm font-medium text-gray-900">{user.batch_year || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Department</span>
              <span className="text-sm font-medium text-gray-900">{user.department || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Schedule</h2>
          <div className="space-y-4">
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V7a2 2 0 012-2h4a2 2 0 012 2v4m-6 0v4m0 0v4a2 2 0 002 2h4a2 2 0 002-2v-4m-6 0h6" />
              </svg>
              <p className="mt-2 text-sm text-gray-500">No classes scheduled for today</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
