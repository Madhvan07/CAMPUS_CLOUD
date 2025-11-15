import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getStudentCourses, getAvailableCourses, enrollCourse, unenrollCourse } from '../services/api';

export default function CoursesPage() {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('enrolled');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const [enrolledData, availableData] = await Promise.all([
        getStudentCourses(),
        getAvailableCourses()
      ]);
      setEnrolledCourses(enrolledData);
      setAvailableCourses(availableData);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId, currentSemester = 1) => {
    try {
      setEnrolling(true);
      await enrollCourse(courseId, currentSemester);
      await fetchCourses(); // Refresh the lists
      setError('');
    } catch (error) {
      console.error('Error enrolling in course:', error);
      setError(error.message || 'Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  const handleUnenroll = async (enrollmentId) => {
    try {
      setEnrolling(true);
      await unenrollCourse(enrollmentId);
      await fetchCourses(); // Refresh the lists
      setError('');
    } catch (error) {
      console.error('Error unenrolling from course:', error);
      setError(error.message || 'Failed to unenroll from course');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6">
                <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
                <div className="h-3 bg-gray-300 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-300 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-600 mt-2">Manage your course enrollments</p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('enrolled')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'enrolled'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Enrolled Courses ({enrolledCourses.length})
              </button>
              <button
                onClick={() => setActiveTab('available')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'available'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Available Courses ({availableCourses.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Enrolled Courses Tab */}
        {activeTab === 'enrolled' && (
          <div>
            {enrolledCourses.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No enrolled courses</h3>
                <p className="text-gray-500">You haven't enrolled in any courses yet. Check the available courses tab to get started.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledCourses.map((enrollment) => (
                  <div key={enrollment.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">{enrollment.course_name}</h3>
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                          {enrollment.course_code}
                        </span>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Department:</span>
                          <span className="font-medium">{enrollment.department_name}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Current Semester:</span>
                          <span className="font-medium">{enrollment.current_semester}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Enrolled:</span>
                          <span className="font-medium">{new Date(enrollment.enrollment_date).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {enrollment.course?.subjects && enrollment.course.subjects.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Subjects</h4>
                          <div className="space-y-1">
                            {enrollment.course.subjects.slice(0, 3).map((subject) => (
                              <div key={subject.id} className="flex justify-between text-xs">
                                <span className="text-gray-600">{subject.name}</span>
                                <span className="text-gray-500">Sem {subject.semester}</span>
                              </div>
                            ))}
                            {enrollment.course.subjects.length > 3 && (
                              <div className="text-xs text-gray-500">
                                +{enrollment.course.subjects.length - 3} more subjects
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <button
                          onClick={() => handleUnenroll(enrollment.id)}
                          disabled={enrolling}
                          className="w-full px-4 py-2 text-sm font-medium text-red-600 border border-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {enrolling ? 'Unenrolling...' : 'Unenroll'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Available Courses Tab */}
        {activeTab === 'available' && (
          <div>
            {availableCourses.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No available courses</h3>
                <p className="text-gray-500">You're already enrolled in all available courses for your department.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableCourses.map((course) => (
                  <div key={course.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">{course.name}</h3>
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          {course.code}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-4">{course.description}</p>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Department:</span>
                          <span className="font-medium">{course.department_name}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Duration:</span>
                          <span className="font-medium">{course.duration_years} years</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Semesters:</span>
                          <span className="font-medium">{course.total_semesters}</span>
                        </div>
                      </div>

                      {course.subjects && course.subjects.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Subjects</h4>
                          <div className="space-y-1">
                            {course.subjects.slice(0, 3).map((subject) => (
                              <div key={subject.id} className="flex justify-between text-xs">
                                <span className="text-gray-600">{subject.name}</span>
                                <span className="text-gray-500">Sem {subject.semester}</span>
                              </div>
                            ))}
                            {course.subjects.length > 3 && (
                              <div className="text-xs text-gray-500">
                                +{course.subjects.length - 3} more subjects
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <button
                          onClick={() => handleEnroll(course.id)}
                          disabled={enrolling}
                          className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {enrolling ? 'Enrolling...' : 'Enroll Now'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
