import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getStudentAssignments, submitAssignment } from '../services/api';
import AssignmentCard from '../components/AssignmentCard';
import AssignmentFilters from '../components/AssignmentFilters';

export default function AssignmentsPage() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submissionModal, setSubmissionModal] = useState({ show: false, assignment: null });
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Filter and search states
  const [filters, setFilters] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('-created_at');

  useEffect(() => {
    fetchAssignments();
  }, [filters, sortBy]);

  useEffect(() => {
    applySearchAndFilters();
  }, [assignments, searchQuery]);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const data = await getStudentAssignments({ ...filters, sort_by: sortBy });
      setAssignments(data);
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
        assignment.subject_name.toLowerCase().includes(query) ||
        (assignment.course_name && assignment.course_name.toLowerCase().includes(query))
      );
    }

    setFilteredAssignments(filtered);
  };

  const handleSubmitAssignment = (assignment) => {
    setSubmissionModal({ show: true, assignment });
    setSubmissionText('');
    setSubmissionFile(null);
    setError('');
  };

  const handleSubmissionSubmit = async () => {
    if (!submissionText.trim() && !submissionFile) {
      setError('Please enter your submission text or upload a file');
      return;
    }

    try {
      setSubmitting(true);
      
      const submissionData = {
        submission_text: submissionText.trim() || ''
      };
      
      // Add file if selected
      if (submissionFile) {
        submissionData.attachment = submissionFile;
      }
      
      await submitAssignment(submissionModal.assignment.id, submissionData);
      
      // Refresh assignments to show updated submission status
      await fetchAssignments();
      
      // Close modal and reset form
      setSubmissionModal({ show: false, assignment: null });
      setSubmissionText('');
      setSubmissionFile(null);
      setError('');
    } catch (error) {
      console.error('Error submitting assignment:', error);
      setError('Failed to submit assignment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewAssignment = (assignment) => {
    // For now, just show the submission modal with read-only view
    setSubmissionModal({ show: true, assignment });
    setSubmissionText(assignment.submission?.submission_text || '');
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

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Assignments</h1>
          <p className="text-gray-600 mt-2">View and manage your course assignments</p>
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
                Pending: {filteredAssignments.filter(a => !a.submission).length}
              </span>
              <span>
                Submitted: {filteredAssignments.filter(a => a.submission).length}
              </span>
              <span>
                Graded: {filteredAssignments.filter(a => a.submission?.marks_obtained !== null).length}
              </span>
            </div>
          </div>
        </div>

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
                : 'You don\'t have any assignments at the moment.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredAssignments.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                userRole="student"
                onView={handleViewAssignment}
                onSubmit={handleSubmitAssignment}
              />
            ))}
          </div>
        )}

        {/* Submission Modal */}
        {submissionModal.show && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {submissionModal.assignment.submission ? 'View Submission' : 'Submit Assignment'}
                </h3>
                
                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">
                    {submissionModal.assignment.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-4">
                    {submissionModal.assignment.description}
                  </p>
                  
                  {submissionModal.assignment.submission ? (
                    <div className="space-y-3">
                      {submissionModal.assignment.submission.submission_text && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Your Submission Text
                          </label>
                          <div className="p-3 bg-gray-50 rounded-md text-sm">
                            {submissionModal.assignment.submission.submission_text}
                          </div>
                        </div>
                      )}
                      
                      {submissionModal.assignment.submission.attachment && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Your Submitted File
                          </label>
                          <div className="p-3 bg-blue-50 rounded-md">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-blue-700">
                                📎 {submissionModal.assignment.submission.attachment.split('/').pop()}
                              </span>
                              <button
                                onClick={() => {
                                  const fullUrl = `http://127.0.0.1:8000${submissionModal.assignment.submission.attachment}`;
                                  window.open(fullUrl, '_blank');
                                }}
                                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                              >
                                Download
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {submissionModal.assignment.submission.marks_obtained !== null && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Grade
                          </label>
                          <div className="p-3 bg-green-50 rounded-md text-sm">
                            {submissionModal.assignment.submission.marks_obtained}/{submissionModal.assignment.total_marks}
                          </div>
                        </div>
                      )}
                      
                      {submissionModal.assignment.submission.feedback && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Feedback
                          </label>
                          <div className="p-3 bg-blue-50 rounded-md text-sm">
                            {submissionModal.assignment.submission.feedback}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Your Submission Text
                        </label>
                        <textarea
                          value={submissionText}
                          onChange={(e) => setSubmissionText(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows={4}
                          placeholder="Enter your submission text here..."
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Upload File (Optional)
                        </label>
                        <input
                          type="file"
                          onChange={(e) => setSubmissionFile(e.target.files[0] || null)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Supported formats: PDF, DOC, DOCX, TXT, JPG, JPEG, PNG
                        </p>
                        {submissionFile && (
                          <div className="mt-2 p-2 bg-blue-50 rounded-md">
                            <p className="text-sm text-blue-700">
                              Selected file: {submissionFile.name}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="mb-4 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setSubmissionModal({ show: false, assignment: null })}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Close
                  </button>
                  {!submissionModal.assignment.submission && (
                    <button
                      onClick={handleSubmissionSubmit}
                      disabled={submitting}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
