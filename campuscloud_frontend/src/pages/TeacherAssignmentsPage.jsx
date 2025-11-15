import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { getTeacherAssignments, createAssignment, updateAssignment, deleteAssignment, getSubjects, getAssignmentSubmissions, gradeSubmission } from '../services/api';
import AssignmentCard from '../components/AssignmentCard';
import AssignmentFilters from '../components/AssignmentFilters';

export default function TeacherAssignmentsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const subjectFilter = searchParams.get('subject');
  const [assignments, setAssignments] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [createFormData, setCreateFormData] = useState({
    title: '',
    description: '',
    subject: subjectFilter || '',
    due_date: '',
    total_marks: 100,
    priority: 'medium',
    status: 'published',
    attachment: null
  });
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [submissionsModal, setSubmissionsModal] = useState({ show: false, assignment: null, submissions: [] });
  const [gradingModal, setGradingModal] = useState({ show: false, submission: null, marks: '', feedback: '' });
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  
  // Filter and search states
  const [filters, setFilters] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('-created_at');

  useEffect(() => {
    fetchAssignments();
    fetchSubjects();
  }, [filters, sortBy]);

  useEffect(() => {
    applySearchAndFilters();
  }, [assignments, searchQuery]);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      console.log('Fetching teacher assignments...');
      const assignmentsData = await getTeacherAssignments({ ...filters, sort_by: sortBy });
      console.log('Teacher assignments received:', assignmentsData);
      
      // Transform data to match component expectations
      let transformedAssignments = assignmentsData.map(assignment => ({
        id: assignment.id,
        title: assignment.title,
        description: assignment.description,
        subject: assignment.subject_name || 'Unknown Subject',
        subject_id: assignment.subject,
        due_date: assignment.due_date,
        total_marks: assignment.total_marks,
        created_at: assignment.created_at,
        updated_at: assignment.updated_at,
        created_by_name: assignment.created_by_name,
        submissions_count: assignment.submissions_count || 0,
        pending_submissions: assignment.pending_submissions || 0,
        status: assignment.status || 'published',
        priority: assignment.priority || 'medium',
        attachment_url: assignment.attachment_url,
        course_name: assignment.course_name
      }));
      
      // Filter by subject if specified in URL params
      if (subjectFilter) {
        transformedAssignments = transformedAssignments.filter(
          assignment => assignment.subject_id === parseInt(subjectFilter)
        );
      }
      
      setAssignments(transformedAssignments);
      setError('');
    } catch (error) {
      console.error('Error fetching assignments:', error);
      setError('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const applySearchAndFilters = () => {
    let filtered = [...assignments];

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(assignment =>
        assignment.title.toLowerCase().includes(query) ||
        assignment.description.toLowerCase().includes(query) ||
        assignment.subject.toLowerCase().includes(query) ||
        (assignment.course_name && assignment.course_name.toLowerCase().includes(query))
      );
    }

    setFilteredAssignments(filtered);
  };

  const fetchSubjects = async () => {
    try {
      console.log('Fetching subjects for assignment creation...');
      const subjectsData = await getSubjects();
      console.log('Subjects received:', subjectsData);
      setSubjects(subjectsData);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      console.log('Creating assignment with data:', createFormData);
      
      // Validate form data
      if (!createFormData.title || !createFormData.description || !createFormData.subject || !createFormData.due_date) {
        setError('Please fill in all required fields');
        return;
      }
      
      const assignmentData = {
        title: createFormData.title,
        description: createFormData.description,
        subject: parseInt(createFormData.subject),
        due_date: createFormData.due_date,
        total_marks: parseInt(createFormData.total_marks),
        priority: createFormData.priority,
        status: createFormData.status,
        attachment: createFormData.attachment
      };
      
      if (editingAssignment) {
        // Update existing assignment
        await updateAssignment(editingAssignment.id, assignmentData);
        setEditingAssignment(null);
      } else {
        // Create new assignment
        await createAssignment(assignmentData);
      }
      
      // Refresh assignments list
      await fetchAssignments();
      
      // Reset form
      setShowCreateForm(false);
      setCreateFormData({
        title: '',
        description: '',
        subject: '',
        due_date: '',
        total_marks: 100,
        priority: 'medium',
        status: 'published',
        attachment: null
      });
      setError('');
    } catch (error) {
      console.error('Error saving assignment:', error);
      setError('Error saving assignment. Please try again.');
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setCreateFormData({
      title: assignment.title,
      description: assignment.description,
      subject: assignment.subject_id.toString(),
      due_date: assignment.due_date.slice(0, 16), // Format for datetime-local input
      total_marks: assignment.total_marks,
      priority: assignment.priority,
      status: assignment.status,
      attachment: null
    });
    setShowCreateForm(true);
  };

  const handleDelete = async (assignmentId) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        await deleteAssignment(assignmentId);
        await fetchAssignments();
      } catch (error) {
        console.error('Error deleting assignment:', error);
        setError('Error deleting assignment. Please try again.');
      }
    }
  };

  const handleViewSubmissions = async (assignment) => {
    try {
      setLoadingSubmissions(true);
      const submissions = await getAssignmentSubmissions(assignment.id);
      setSubmissionsModal({ show: true, assignment, submissions });
    } catch (error) {
      console.error('Error fetching submissions:', error);
      setError('Failed to load submissions');
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleGradeSubmission = (submission) => {
    setGradingModal({ 
      show: true, 
      submission, 
      marks: submission.marks_obtained || '', 
      feedback: submission.feedback || '' 
    });
  };

  const handleSaveGrade = async () => {
    try {
      const { submission, marks, feedback } = gradingModal;
      await gradeSubmission(submission.id, parseInt(marks), feedback);
      
      // Refresh submissions
      await handleViewSubmissions(submissionsModal.assignment);
      setGradingModal({ show: false, submission: null, marks: '', feedback: '' });
    } catch (error) {
      console.error('Error grading submission:', error);
      setError('Failed to save grade');
    }
  };

  const handleDownloadSubmissionAttachment = async (attachmentUrl) => {
    try {
      // Construct the full URL with the backend base URL
      const fullUrl = `http://127.0.0.1:8000${attachmentUrl}`;
      console.log('Downloading submission from URL:', fullUrl);
      
      const response = await fetch(fullUrl, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = attachmentUrl.split('/').pop();
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading submission attachment:', error);
      alert('Failed to download submission attachment. Please try again.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setCreateFormData(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleSort = (sort) => {
    setSortBy(sort);
  };

  const handleClearFilters = () => {
    setFilters({});
    setSearchQuery('');
    setSortBy('-created_at');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Assignments</h1>
            <p className="text-gray-600 mt-2">Create and manage course assignments</p>
          </div>
          <button
            onClick={() => {
              setShowCreateForm(true);
              setEditingAssignment(null);
              setCreateFormData({
                title: '',
                description: '',
                subject: '',
                due_date: '',
                total_marks: 100,
                priority: 'medium',
                status: 'published',
                attachment: null
              });
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Assignment
          </button>
        </div>

        {/* Filters */}
        <AssignmentFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onSearch={handleSearch}
          onSort={handleSort}
          onClear={handleClearFilters}
        />

        {/* Results Summary */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {filteredAssignments.length} of {assignments.length} assignments
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span>
                Total Submissions: {filteredAssignments.reduce((sum, a) => sum + (a.submissions_count || 0), 0)}
              </span>
              <span>
                Pending Grades: {filteredAssignments.reduce((sum, a) => sum + (a.pending_submissions || 0), 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Create/Edit Assignment Form */}
        {showCreateForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              {editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
            </h2>
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={createFormData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                  <select
                    name="subject"
                    value={createFormData.subject}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Subject</option>
                    {subjects.map(subject => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name} ({subject.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea
                  name="description"
                  value={createFormData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date *</label>
                  <input
                    type="datetime-local"
                    name="due_date"
                    value={createFormData.due_date}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Marks</label>
                  <input
                    type="number"
                    name="total_marks"
                    value={createFormData.total_marks}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    name="priority"
                    value={createFormData.priority}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    name="status"
                    value={createFormData.status}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Attachment</label>
                <input
                  type="file"
                  name="attachment"
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: PDF, DOC, DOCX, TXT, JPG, JPEG, PNG
                </p>
              </div>

              {error && (
                <div className="text-red-600 text-sm">
                  {error}
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setEditingAssignment(null);
                    setError('');
                  }}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {editingAssignment ? 'Update Assignment' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Assignments Grid */}
        {filteredAssignments.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
            <p className="text-gray-500">
              {searchQuery || Object.keys(filters).some(key => filters[key]) 
                ? 'Try adjusting your search or filters.' 
                : 'Create your first assignment to get started.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredAssignments.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                userRole="teacher"
                onView={() => handleViewSubmissions(assignment)}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onViewSubmissions={handleViewSubmissions}
              />
            ))}
          </div>
        )}

        {/* Submissions Modal */}
        {submissionsModal.show && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Submissions for: {submissionsModal.assignment.title}
                </h3>
                <button
                  onClick={() => setSubmissionsModal({ show: false, assignment: null, submissions: [] })}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {loadingSubmissions ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading submissions...</p>
                </div>
              ) : submissionsModal.submissions.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">No submissions yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Student
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Submitted
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Attachment
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Grade
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {submissionsModal.submissions.map((submission) => (
                        <tr key={submission.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {submission.student_name}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(submission.submitted_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {submission.attachment_url ? (
                              <button
                                onClick={() => handleDownloadSubmissionAttachment(submission.attachment_url)}
                                className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                              >
                                Download
                              </button>
                            ) : (
                              <span className="text-gray-400">No file</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              submission.marks_obtained !== null 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {submission.marks_obtained !== null ? 'Graded' : 'Pending'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {submission.marks_obtained !== null 
                              ? `${submission.marks_obtained}/${submissionsModal.assignment.total_marks}`
                              : 'Not graded'
                            }
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleGradeSubmission(submission)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Grade
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Grading Modal */}
        {gradingModal.show && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Grade Submission
                </h3>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Marks (out of {submissionsModal.assignment?.total_marks || 100})
                  </label>
                  <input
                    type="number"
                    value={gradingModal.marks}
                    onChange={(e) => setGradingModal(prev => ({ ...prev, marks: e.target.value }))}
                    min="0"
                    max={submissionsModal.assignment?.total_marks || 100}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Feedback
                  </label>
                  <textarea
                    value={gradingModal.feedback}
                    onChange={(e) => setGradingModal(prev => ({ ...prev, feedback: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Provide feedback for the student..."
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setGradingModal({ show: false, submission: null, marks: '', feedback: '' })}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveGrade}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Save Grade
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
