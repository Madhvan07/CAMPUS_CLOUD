import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getSubjects } from '../services/api';

export default function SubjectsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      console.log('Fetching subjects for user:', user);
      const subjectsData = await getSubjects();
      console.log('Subjects data received:', subjectsData);
      
      // Transform the data to match our component's expected format
      const transformedSubjects = subjectsData.map(subject => ({
        id: subject.id,
        name: subject.name,
        code: subject.code,
        course: subject.course_name || 'Unknown Course',
        semester: subject.semester,
        credits: subject.credits,
        description: subject.description || 'No description available',
        is_active: subject.is_active,
        student_count: subject.enrolled_students_count || 0,
        teacher: subject.teacher_name || subject.teacher_username || 'Unassigned'
      }));
      
      console.log('Transformed subjects:', transformedSubjects);
      setSubjects(transformedSubjects);
      setError('');
    } catch (error) {
      console.error('Error fetching subjects:', error);
      console.error('Error details:', error.response?.data || error.message);
      setError('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  const getSemesterColor = (semester) => {
    const colors = {
      1: 'bg-blue-100 text-blue-800',
      2: 'bg-green-100 text-green-800',
      3: 'bg-yellow-100 text-yellow-800',
      4: 'bg-purple-100 text-purple-800',
      5: 'bg-pink-100 text-pink-800',
      6: 'bg-indigo-100 text-indigo-800',
      7: 'bg-red-100 text-red-800',
      8: 'bg-gray-100 text-gray-800'
    };
    return colors[semester] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Subjects</h1>
            <p className="text-gray-600 mt-2">Manage your assigned subjects and courses</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Subjects</p>
              <p className="text-2xl font-bold text-blue-600">{subjects.length}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Students</p>
              <p className="text-2xl font-bold text-green-600">
                {subjects.reduce((total, subject) => total + subject.student_count, 0)}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Subjects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div key={subject.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="p-6">
                {/* Subject Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {subject.name}
                    </h3>
                    <p className="text-sm text-gray-500">{subject.code}</p>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getSemesterColor(subject.semester)}`}>
                    Semester {subject.semester}
                  </div>
                </div>

                {/* Course Info */}
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Course:</span> {subject.course}
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Teacher:</span> {subject.teacher}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Credits:</span> {subject.credits}
                  </p>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-700 mb-4 line-clamp-3">
                  {subject.description}
                </p>

                {/* Stats */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Students</p>
                      <p className="text-lg font-semibold text-blue-600">{subject.student_count}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Status</p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        subject.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {subject.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => navigate(`/teacher-assignments?subject=${subject.id}`)}
                      className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                      Assignments
                    </button>
                    <button 
                      onClick={() => navigate(`/teacher-messages?subject=${subject.id}`)}
                      className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                    >
                      Messages
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {subjects.length === 0 && (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No subjects assigned</h3>
            <p className="mt-1 text-sm text-gray-500">
              You haven't been assigned to any subjects yet.
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => navigate('/teacher-assignments')}
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900">Create Assignment</p>
                <p className="text-xs text-gray-500">Add new assignment for students</p>
              </div>
            </button>
            
            <button 
              onClick={() => navigate('/teacher-messages')}
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-purple-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900">Send Message</p>
                <p className="text-xs text-gray-500">Communicate with students</p>
              </div>
            </button>
            
            <button 
              onClick={() => navigate('/notifications')}
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M9 11h.01M12 14h.01M12 11h.01M12 8h.01M12 5h.01M15 11h.01M15 8h.01M15 5h.01M18 8h.01M18 5h.01" />
              </svg>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900">Send Notifications</p>
                <p className="text-xs text-gray-500">Send announcements to students</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
