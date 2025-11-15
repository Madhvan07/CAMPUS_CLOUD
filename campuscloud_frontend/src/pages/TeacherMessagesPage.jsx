import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { getStudents, getMessages, sendMessage, markMessageRead } from '../services/api';

export default function TeacherMessagesPage() {
  const { user, dashboardData } = useAuth();
  // Use dashboardData.user for profile_id, fallback to user for other data
  const currentUser = dashboardData?.user || user;
  const [searchParams] = useSearchParams();
  const subjectFilter = searchParams.get('subject'); // Get subject ID from URL params
  const [messages, setMessages] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [showSendForm, setShowSendForm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [messageContent, setMessageContent] = useState('');

  useEffect(() => {
    fetchMessages();
    fetchStudents();
  }, []);

    const fetchMessages = async () => {
    try {
      setLoading(true);
      const data = await getMessages();
      
      // Transform the API data to match our frontend format
      const transformedMessages = data.map(message => {
        console.log('Message sender ID:', message.sender.id, 'User ID:', currentUser.id, 'User profile ID:', currentUser.profile_id);
        const isSentByMe = message.sender.id === currentUser.profile_id; // Use profile_id for comparison
        return {
          id: message.id,
          sender: {
            id: message.sender.id,
            name: `${message.sender.user.first_name} ${message.sender.user.last_name}`,
            student_id: message.sender.student_profile?.student_id || null,
            employee_id: message.sender.teacher_profile?.employee_id || null
          },
          receiver: {
            id: message.receiver.id,
            name: `${message.receiver.user.first_name} ${message.receiver.user.last_name}`,
            student_id: message.receiver.student_profile?.student_id || null,
            employee_id: message.receiver.teacher_profile?.employee_id || null
          },
          content: message.content,
          subject: message.subject,
          is_read: message.is_read,
          created_at: message.created_at,
          direction: isSentByMe ? 'sent' : 'received'
        };
      });
      
      setMessages(transformedMessages);
      setError('');
    } catch (error) {
      console.error('Error fetching messages:', error);
      setError('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await getStudents();
      // Transform the data to match the expected format
      const studentsData = response.map(student => ({
        id: student.user_profile.id, // Use UserProfile ID instead of User ID
        name: `${student.user_profile.user.first_name} ${student.user_profile.user.last_name}`,
        student_id: student.student_id,
        department: student.department.name
      }));
      setStudents(studentsData);
    } catch (error) {
      console.error('Error fetching students:', error);
      setError('Failed to load students');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !messageContent.trim()) {
      setError('Please select a student and enter a message');
      return;
    }

    try {
      setSending(true);
      const student = students.find(s => s.id == selectedStudent);
      
      // Send message via API
      const messageData = {
        receiver_id: selectedStudent,
        content: messageContent,
        subject: `Message from ${currentUser.first_name} ${currentUser.last_name}`
      };
      
      await sendMessage(messageData);
      
      // Refresh messages to get the updated list
      await fetchMessages();
      
      setSelectedStudent('');
      setMessageContent('');
      setShowSendForm(false);
      setError('');
    } catch (error) {
      console.error('Error sending message:', error);
      setError('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getUnreadCount = () => {
    return messages.filter(msg => msg.direction === 'received' && !msg.is_read).length;
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      await markMessageRead(messageId);
      // Refresh messages to update the read status
      await fetchMessages();
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const handleReply = (message) => {
    // Set the selected student to the sender of the message (if it's a received message)
    const studentId = message.direction === 'received' ? message.sender.id : message.receiver.id;
    const student = students.find(s => s.id == studentId);
    
    if (student) {
      setSelectedStudent(studentId);
      setMessageContent(''); // Start with empty message for clean reply
      
      // Show the form if it's not already shown
      if (!showSendForm) {
        setShowSendForm(true);
      }
      
      // Wait for the form to render, then scroll to it
      setTimeout(() => {
        document.getElementById('teacher-message-form')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {subjectFilter ? 'Subject Messages' : 'Messages'}
            </h1>
            <p className="text-gray-600 mt-2">
              {subjectFilter 
                ? 'Messages related to the selected subject'
                : 'Communicate with your students'
              }
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {getUnreadCount() > 0 && (
              <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                {getUnreadCount()} unread
              </div>
            )}
            
            <button
              onClick={() => setShowSendForm(!showSendForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Send Message
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Send Message Form */}
        {showSendForm && (
          <div id="teacher-message-form" className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {selectedStudent ? 'Send Message' : 'Send New Message'}
            </h2>
            <form onSubmit={handleSendMessage} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Student *</label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Choose a student...</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.student_id}) - {student.department}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
                <textarea
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  placeholder="Type your message here..."
                  disabled={sending}
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowSendForm(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  disabled={sending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  disabled={sending}
                >
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Messages List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Message History</h2>
          </div>
          
          {messages.length === 0 ? (
            <div className="p-8 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="mt-2 text-sm text-gray-500">No messages yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {messages.map((message) => (
                <div 
                  key={message.id} 
                  className={`p-6 hover:bg-gray-50 transition-colors ${
                    message.direction === 'received' && !message.is_read ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">
                          {message.direction === 'sent' ? message.receiver.name : message.sender.name}
                        </h3>
                        {message.direction === 'received' && !message.is_read && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            New
                          </span>
                        )}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          message.direction === 'sent' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {message.direction === 'sent' ? 'Sent' : 'Received'}
                        </span>
                      </div>
                      
                                              <div className="flex items-center space-x-4 mb-3 text-sm text-gray-500">
                          <span>
                            {message.direction === 'sent' 
                              ? `To: ${message.receiver.name || 'Unknown'}`
                              : `From: ${message.sender.name || 'Unknown'}`
                            }
                          </span>
                          <span>•</span>
                          <span>{formatDate(message.created_at)}</span>
                        </div>
                      
                      <p className="text-gray-700 mb-3">{message.content}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500">
                          {message.is_read ? 'Read' : 'Unread'}
                        </div>
                        
                        <div className="flex space-x-2">
                          {message.direction === 'received' && !message.is_read && (
                            <button 
                              onClick={() => handleMarkAsRead(message.id)}
                              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Mark as Read
                            </button>
                          )}
                          <button 
                            onClick={() => handleReply(message)}
                            className="text-sm text-gray-600 hover:text-gray-800"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-blue-100">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Messages</p>
                <p className="text-2xl font-semibold text-gray-900">{messages.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-green-100">
                <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Sent Messages</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {messages.filter(msg => msg.direction === 'sent').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-yellow-100">
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M9 11h.01M12 14h.01M12 11h.01M12 8h.01M12 5h.01M15 11h.01M15 8h.01M15 5h.01M18 8h.01M18 5h.01" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Unread Messages</p>
                <p className="text-2xl font-semibold text-gray-900">{getUnreadCount()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
