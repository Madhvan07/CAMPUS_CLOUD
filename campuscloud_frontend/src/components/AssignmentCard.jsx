import React from 'react';

const AssignmentCard = ({ 
  assignment, 
  onView, 
  onSubmit, 
  onEdit, 
  onDelete, 
  onViewSubmissions,
  userRole = 'student' 
}) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDistanceToNow = (date) => {
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'tomorrow';
    if (diffDays < 7) return `in ${diffDays} days`;
    if (diffDays < 30) return `in ${Math.floor(diffDays / 7)} weeks`;
    if (diffDays < 365) return `in ${Math.floor(diffDays / 30)} months`;
    return `in ${Math.floor(diffDays / 365)} years`;
  };

  const getStatusColor = (dueDate, submission) => {
    if (submission) return 'bg-green-100 text-green-800';
    
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'bg-red-100 text-red-800';
    if (diffDays <= 3) return 'bg-yellow-100 text-yellow-800';
    return 'bg-blue-100 text-blue-800';
  };

  const getStatusText = (dueDate, submission) => {
    if (submission) {
      if (submission.marks_obtained !== null) {
        return 'Graded';
      }
      return 'Submitted';
    }
    
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Overdue';
    if (diffDays <= 3) return 'Due Soon';
    return 'Upcoming';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return '🔥';
      case 'medium': return '⚡';
      case 'low': return '📌';
      default: return '📋';
    }
  };

  const handleDownloadAttachment = async (attachmentUrl) => {
    try {
      // Construct the full URL with the backend base URL
      const fullUrl = `http://127.0.0.1:8000${attachmentUrl}`;
      console.log('Downloading from URL:', fullUrl);
      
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
      console.error('Error downloading attachment:', error);
      alert('Failed to download attachment. Please try again.');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{assignment.title}</h3>
              {assignment.priority && (
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(assignment.priority)}`}>
                  {getPriorityIcon(assignment.priority)} {assignment.priority}
                </span>
              )}
              {assignment.status && assignment.status !== 'published' && (
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                  {assignment.status}
                </span>
              )}
            </div>
            <p className="text-gray-600 text-sm mb-3 line-clamp-2">{assignment.description}</p>
          </div>
        </div>

        {/* Subject and Course Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
          <div className="flex items-center">
            <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span className="text-gray-500">Subject:</span>
            <span className="ml-2 font-medium">{assignment.subject_name}</span>
          </div>
          <div className="flex items-center">
            <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="text-gray-500">Course:</span>
            <span className="ml-2 font-medium">{assignment.course_name || 'N/A'}</span>
          </div>
        </div>

        {/* Due Date and Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-gray-500">Due:</span>
            <span className="ml-2 font-medium">{formatDate(assignment.due_date)}</span>
            <span className="ml-2 text-xs text-gray-400">
              ({formatDistanceToNow(new Date(assignment.due_date))})
            </span>
          </div>
          <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(assignment.due_date, assignment.submission)}`}>
            {getStatusText(assignment.due_date, assignment.submission)}
          </span>
        </div>
      </div>

      {/* Attachment Section */}
      {assignment.attachment_url && (
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center">
            <svg className="w-4 h-4 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
            <span className="text-sm text-gray-600">Attachment available</span>
            <button
              onClick={() => handleDownloadAttachment(assignment.attachment_url)}
              className="ml-auto text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Download
            </button>
          </div>
        </div>
      )}

      {/* Submission Info (for students) */}
      {userRole === 'student' && assignment.submission && (
        <div className="px-6 py-3 bg-green-50 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-green-700">Submitted on {formatDate(assignment.submission.submitted_at)}</span>
            </div>
            {assignment.submission.marks_obtained !== null && (
              <span className="text-sm font-medium text-green-700">
                Score: {assignment.submission.marks_obtained}/{assignment.total_marks}
              </span>
            )}
          </div>
          
          {/* Submission Attachment */}
          {assignment.submission.attachment && (
            <div className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              <span className="text-sm text-gray-600">Your submission file</span>
              <button
                onClick={() => handleDownloadAttachment(assignment.submission.attachment)}
                className="ml-auto text-green-600 hover:text-green-800 text-sm font-medium"
              >
                Download
              </button>
            </div>
          )}
        </div>
      )}

      {/* Teacher Stats (for teachers) */}
      {userRole === 'teacher' && (
        <div className="px-6 py-3 bg-blue-50 border-b border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <svg className="w-4 h-4 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-blue-700">
                {assignment.submissions_count || 0} submissions
              </span>
            </div>
            <div className="flex items-center">
              <svg className="w-4 h-4 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-orange-700">
                {assignment.pending_submissions || 0} pending
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">
              Created by {assignment.created_by_name}
            </span>
            <span className="text-xs text-gray-400">
              {formatDistanceToNow(new Date(assignment.created_at))}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            {userRole === 'student' ? (
              <>
                <button
                  onClick={() => onView(assignment)}
                  className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  View Details
                </button>
                {!assignment.submission && (
                  <button
                    onClick={() => onSubmit(assignment)}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Submit
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={() => onView(assignment)}
                  className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  View
                </button>
                <button
                  onClick={() => onEdit(assignment)}
                  className="px-3 py-1 text-sm text-green-600 hover:text-green-800 font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => onViewSubmissions(assignment)}
                  className="px-3 py-1 text-sm text-purple-600 hover:text-purple-800 font-medium"
                >
                  Submissions
                </button>
                <button
                  onClick={() => onDelete(assignment.id)}
                  className="px-3 py-1 text-sm text-red-600 hover:text-red-800 font-medium"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentCard;
