import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getStudentMessages, sendStudentMessage, getTeachers, markMessageRead } from '../services/api';

export default function MessagesPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [replyTo, setReplyTo] = useState(null);

  useEffect(() => {
    fetchMessages();
    fetchTeachers();
  }, []);

  const fetchMessages = async () => {
    try {
      const data = await getStudentMessages();
      setMessages(data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const data = await getTeachers();
      setTeachers(data);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedTeacher || !newMessage.trim()) return;

    try {
      setSending(true);
      await sendStudentMessage(selectedTeacher, newMessage);
      
      setNewMessage('');
      setSelectedTeacher('');
      setReplyTo(null); // Clear reply state
      fetchMessages(); // Refresh messages
    } catch (error) {
      console.error('Error sending message:', error);
      setError('Failed to send message');
    } finally {
      setSending(false);
    }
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
    // Set the teacher to reply to
    setSelectedTeacher(message.sender.id);
    setReplyTo(message);
    // Focus on the message textarea (we'll add this)
    setNewMessage('');
    // Scroll to the form
    document.getElementById('message-form')?.scrollIntoView({ behavior: 'smooth' });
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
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
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
          <p className="text-gray-600 mt-2">Communicate with your teachers</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Send Message Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {replyTo ? 'Reply to Message' : 'Send New Message'}
              </h2>
              
              {replyTo && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg border">
                  <p className="text-sm text-gray-600">Replying to:</p>
                  <p className="text-sm font-medium text-gray-800">{replyTo.sender?.user?.first_name} {replyTo.sender?.user?.last_name}</p>
                  <p className="text-xs text-gray-500 truncate">{replyTo.content}</p>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="mt-2 text-xs text-red-600 hover:text-red-800"
                  >
                    Cancel Reply
                  </button>
                </div>
              )}
              
              <form id="message-form" onSubmit={handleSendMessage} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Teacher
                  </label>
                  <select
                    value={selectedTeacher}
                    onChange={(e) => setSelectedTeacher(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={replyTo} // Disable when replying to specific teacher
                  >
                    <option value="">Choose a teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.user_profile.id}>
                        {teacher.user_profile.user.first_name} {teacher.user_profile.user.last_name} - {teacher.department.name}
                      </option>
                    ))}
                  </select>
                  {replyTo && (
                    <p className="mt-1 text-xs text-gray-500">
                      Replying to: {replyTo.sender?.user?.first_name} {replyTo.sender?.user?.last_name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Type your message here..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending || !selectedTeacher || !newMessage.trim()}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
              </form>

              {error && (
                <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Messages List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Message History</h2>
              </div>

              {messages.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-gray-400 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No messages yet</h3>
                  <p className="text-gray-500">Start a conversation with your teachers.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {messages.map((message) => {
                    const isReceived = message.sender.id !== user?.profile_id;
                    const isSent = message.sender.id === user?.profile_id;
                    
                    return (
                      <div 
                        key={message.id} 
                        className={`p-6 hover:bg-gray-50 transition-colors ${
                          isReceived && !message.is_read ? 'bg-blue-50' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                                isSent ? 'bg-green-500' : 'bg-blue-500'
                              }`}>
                                <span className="text-white text-sm font-medium">
                                  {message.sender?.user?.first_name?.[0] || 'U'}
                                </span>
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <p className="text-sm font-medium text-gray-900">
                                  {message.sender?.user?.first_name} {message.sender?.user?.last_name}
                                </p>
                                {isReceived && !message.is_read && (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    New
                                  </span>
                                )}
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  isSent 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {isSent ? 'Sent' : 'Received'}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500">
                                {message.sender?.department?.name}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs text-gray-500">
                            {formatDate(message.created_at)}
                          </span>
                        </div>
                        
                        <div className="ml-11">
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {message.content}
                          </p>
                          
                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              {message.is_read && (
                                <>
                                  <span className="text-xs text-gray-500">Read</span>
                                  <svg className="h-3 w-3 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </>
                              )}
                            </div>
                            
                            <div className="flex space-x-2">
                              {/* Show Mark as Read only for received unread messages */}
                              {message.sender.id !== user?.profile_id && !message.is_read && (
                                <button 
                                  onClick={() => handleMarkAsRead(message.id)}
                                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Mark as Read
                                </button>
                              )}
                              {/* Show Reply only for received messages */}
                              {message.sender.id !== user?.profile_id && (
                                <button 
                                  onClick={() => handleReply(message)}
                                  className="text-sm text-gray-600 hover:text-gray-800"
                                >
                                  Reply
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}