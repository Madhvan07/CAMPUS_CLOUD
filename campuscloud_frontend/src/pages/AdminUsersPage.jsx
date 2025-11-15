import { useState, useEffect } from 'react';
import { 
  getAdminUsers, deleteAdminUser,
  getAdminDepartments, generateBatchUsers, updateUser
} from '../services/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [roleFilter, setRoleFilter] = useState('all'); // New filter state
  const [searchQuery, setSearchQuery] = useState(''); // Search query state
  const [expandedGroups, setExpandedGroups] = useState({
    student: true,
    teacher: true,
    hod: true,
    admin: true
  }); // New state for collapsible groups
  const [batchFormData, setBatchFormData] = useState({
    user_type: 'student',
    count: 10,
    department_id: '',
    batch_year: new Date().getFullYear(),
    semester: 1
  });
  const [batchLoading, setBatchLoading] = useState(false);
  const [generatedUsers, setGeneratedUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getAdminUsers();
      setUsers(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching users:', error);
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const data = await getAdminDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };



  // Filter users based on role filter and search query
  const getFilteredUsers = () => {
    let filteredUsers = users;
    
    // Apply role filter
    if (roleFilter !== 'all') {
      filteredUsers = filteredUsers.filter(user => user.role === roleFilter);
    }
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filteredUsers = filteredUsers.filter(user => {
        // Check user object fields
        const userMatch = 
          user.user?.first_name?.toLowerCase().includes(query) ||
          user.user?.last_name?.toLowerCase().includes(query) ||
          user.user?.username?.toLowerCase().includes(query) ||
          user.user?.email?.toLowerCase().includes(query);
        
        // Check phone field
        const phoneMatch = user.phone?.toLowerCase().includes(query);
        
        // Check department name
        const departmentMatch = user.department?.name?.toLowerCase().includes(query);
        
        // Check student-specific fields
        const studentMatch = 
          user.student_profile?.student_id?.toLowerCase().includes(query) ||
          user.student_profile?.semester?.toString().includes(query) ||
          user.student_profile?.batch_year?.toString().includes(query);
        
        // Check teacher-specific fields
        const teacherMatch = 
          user.teacher_profile?.employee_id?.toLowerCase().includes(query) ||
          user.teacher_profile?.qualification?.toLowerCase().includes(query) ||
          user.teacher_profile?.experience_years?.toString().includes(query);
        
        return userMatch || phoneMatch || departmentMatch || studentMatch || teacherMatch;
      });
    }
    
    return filteredUsers;
  };

  // Group users by role
  const getGroupedUsers = () => {
    const filteredUsers = getFilteredUsers();
    const grouped = {
      student: [],
      teacher: [],
      hod: [],
      admin: []
    };

    filteredUsers.forEach(user => {
      if (grouped[user.role]) {
        grouped[user.role].push(user);
      }
    });

    return grouped;
  };

  // Toggle group expansion
  const toggleGroup = (role) => {
    setExpandedGroups(prev => ({
      ...prev,
      [role]: !prev[role]
    }));
  };

  // Get role display name
  const getRoleDisplayName = (role) => {
    const roleNames = {
      student: 'Students',
      teacher: 'Teachers',
      hod: 'HODs',
      admin: 'Admins'
    };
    return roleNames[role] || role;
  };

  // Get role count - always returns total count regardless of current filter
  const getRoleCount = (role) => {
    return users.filter(user => user.role === role).length;
  };



  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    

    
    setBatchLoading(true);
    try {
      const response = await generateBatchUsers(batchFormData);
      setGeneratedUsers(response.users);
      setBatchLoading(false);
      fetchUsers(); // Refresh the users list
      alert(`Successfully generated ${response.users.length} users!`);
    } catch (error) {
      console.error('Error generating batch users:', error);
      alert('Error generating batch users. Please try again.');
      setBatchLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteAdminUser(userId);
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Error deleting user. Please try again.');
      }
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowEditForm(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData(e.target);
      
      // Collect form data
      const userData = {
        first_name: formData.get('first_name'),
        last_name: formData.get('last_name'),
        email: formData.get('email'),
        phone: formData.get('phone') || '',
      };
      
      // Add role-specific fields
      if (editingUser.role === 'student') {
        userData.student_id = formData.get('student_id') || '';
        userData.semester = parseInt(formData.get('semester')) || 1;
        userData.batch_year = parseInt(formData.get('batch_year')) || new Date().getFullYear();
      } else if (editingUser.role === 'teacher') {
        userData.employee_id = formData.get('employee_id') || '';
        userData.qualification = formData.get('qualification') || '';
        userData.experience_years = parseInt(formData.get('experience_years')) || 0;
      }
      
      // Call the API to update the user
      await updateUser(editingUser.id, userData);
      
      setShowEditForm(false);
      setEditingUser(null);
      fetchUsers(); // Refresh the users list
      alert('User updated successfully!');
    } catch (error) {
      console.error('Error updating user:', error);
      alert(`Error updating user: ${error.error || error.message || 'Please try again.'}`);
    }
  };

  const resetBatchForm = () => {
    setBatchFormData({
      user_type: 'student',
      count: 10,
      department_id: '',
      batch_year: new Date().getFullYear(),
      semester: 1
    });
    setGeneratedUsers([]);
  };

  const getRoleBadge = (role) => {
    const colors = {
      admin: 'bg-red-100 text-red-800',
      hod: 'bg-purple-100 text-purple-800',
      teacher: 'bg-blue-100 text-blue-800',
      student: 'bg-green-100 text-green-800'
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[role] || 'bg-gray-100 text-gray-800'}`}>
        {role.toUpperCase()}
      </span>
    );
  };

  // Helper function to get role badge color for group headers
  const getRoleBadgeColor = (role) => {
    const colors = {
      student: 'bg-green-500',
      teacher: 'bg-blue-500',
      hod: 'bg-purple-500',
      admin: 'bg-red-500'
    };
    return colors[role] || 'bg-gray-500';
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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
          <div className="flex space-x-3">
            <button
              onClick={() => {
                setShowBatchForm(true);
                resetBatchForm();
              }}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Generate Batch Users
            </button>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Search Users
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, username, email, phone, department, student ID, or employee ID..."
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Role Filter */}
            <div className="md:w-48">
              <label htmlFor="roleFilter" className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Role
              </label>
              <select
                id="roleFilter"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="teacher">Teachers</option>
                <option value="hod">HODs</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>

          {/* Search Results Summary */}
          {searchQuery && (
            <div className="mt-3 text-sm text-gray-600">
              Found {getFilteredUsers().length} user{getFilteredUsers().length !== 1 ? 's' : ''} matching "{searchQuery}"
            </div>
          )}
        </div>

        {/* Batch User Generation Modal */}
        {showBatchForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Generate Batch Users</h2>
                <button
                  onClick={() => {
                    setShowBatchForm(false);
                    resetBatchForm();
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleBatchSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      User Type *
                    </label>
                    <select
                      required
                      value={batchFormData.user_type}
                      onChange={(e) => setBatchFormData({...batchFormData, user_type: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="student">Students Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Users *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="100"
                      value={batchFormData.count}
                      onChange={(e) => setBatchFormData({...batchFormData, count: parseInt(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="1-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department *
                    </label>
                    <select
                      required
                      value={batchFormData.department_id}
                      onChange={(e) => setBatchFormData({...batchFormData, department_id: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  {(batchFormData.user_type === 'student' || batchFormData.user_type === 'both') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Batch Year (for students)
                      </label>
                      <input
                        type="number"
                        min="2020"
                        max="2030"
                        value={batchFormData.batch_year}
                        onChange={(e) => setBatchFormData({...batchFormData, batch_year: parseInt(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                  {(batchFormData.user_type === 'student' || batchFormData.user_type === 'both') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Semester (for students)
                      </label>
                      <select
                        value={batchFormData.semester}
                        onChange={(e) => setBatchFormData({...batchFormData, semester: parseInt(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="1">Semester 1</option>
                        <option value="2">Semester 2</option>
                        <option value="3">Semester 3</option>
                        <option value="4">Semester 4</option>
                        <option value="5">Semester 5</option>
                        <option value="6">Semester 6</option>
                        <option value="7">Semester 7</option>
                        <option value="8">Semester 8</option>
                      </select>
                    </div>
                  )}
                                     
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <p className="text-sm text-blue-800 font-medium">Important Notes:</p>
                                                                   <ul className="text-sm text-blue-700 mt-1 list-disc list-inside">
                        <li>All generated users will have unique usernames, emails, and phone numbers</li>
                        <li><strong>Students will have password: student123</strong></li>
                        <li>Student IDs will be auto-generated</li>
                        <li>Maximum 100 users can be generated at once</li>
                        <li>All users will be assigned to the selected department</li>
                        <li>Batch Year and Semester are required for students</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowBatchForm(false);
                      resetBatchForm();
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={batchLoading}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-green-400"
                  >
                    {batchLoading ? 'Generating...' : 'Generate Users'}
                  </button>
                </div>
              </form>

              {/* Display Generated Users */}
              {generatedUsers.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Generated Users</h3>
                  
                  {/* Password Information */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <p className="text-sm text-yellow-800 font-medium">Default Passwords:</p>
                        <p className="text-sm text-yellow-700 mt-1">
                          • <strong>Students:</strong> student123 | <strong>Teachers:</strong> teacher123
                        </p>
                        <p className="text-sm text-yellow-700 mt-1">
                          Please inform users to change their passwords after first login.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {generatedUsers.map((user, index) => (
                        <div key={index} className="bg-white p-3 rounded border">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{user.first_name} {user.last_name}</span>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              user.role === 'student' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {user.role.toUpperCase()}
                            </span>
                          </div>
                                                     <div className="text-sm text-gray-600 space-y-1">
                             <div><strong>Username:</strong> {user.username}</div>
                             <div><strong>Email:</strong> {user.email}</div>
                             <div><strong>Password:</strong> {user.password}</div>
                             <div><strong>Phone:</strong> {user.phone}</div>
                             {user.student_id && <div><strong>Student ID:</strong> {user.student_id}</div>}
                             {user.employee_id && <div><strong>Employee ID:</strong> {user.employee_id}</div>}
                             {user.subjects_taught && <div><strong>Subjects:</strong> {user.subjects_taught}</div>}
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
                 )}

        {/* Edit User Modal */}
        {showEditForm && editingUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Edit User</h2>
                <button
                  onClick={() => {
                    setShowEditForm(false);
                    setEditingUser(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                                         <input
                       type="text"
                       name="first_name"
                       required
                       defaultValue={editingUser.user.first_name}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                                         <input
                       type="text"
                       name="last_name"
                       required
                       defaultValue={editingUser.user.last_name}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                                         <input
                       type="email"
                       name="email"
                       required
                       defaultValue={editingUser.user.email}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                                         <input
                       type="tel"
                       name="phone"
                       defaultValue={editingUser.phone || ''}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     />
                  </div>
                  
                  {/* Role-specific fields */}
                  {editingUser.role === 'student' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Student ID
                        </label>
                                                 <input
                           type="text"
                           name="student_id"
                           defaultValue={editingUser.student_profile?.student_id || ''}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                         />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Semester
                        </label>
                                                 <select
                           name="semester"
                           defaultValue={editingUser.student_profile?.semester || 1}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                         >
                          <option value="1">Semester 1</option>
                          <option value="2">Semester 2</option>
                          <option value="3">Semester 3</option>
                          <option value="4">Semester 4</option>
                          <option value="5">Semester 5</option>
                          <option value="6">Semester 6</option>
                          <option value="7">Semester 7</option>
                          <option value="8">Semester 8</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Batch Year
                        </label>
                                                 <input
                           type="number"
                           name="batch_year"
                           min="2020"
                           max="2030"
                           defaultValue={editingUser.student_profile?.batch_year || new Date().getFullYear()}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                         />
                      </div>
                    </>
                  )}
                  
                  {editingUser.role === 'teacher' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Employee ID
                        </label>
                                                 <input
                           type="text"
                           name="employee_id"
                           defaultValue={editingUser.teacher_profile?.employee_id || ''}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                         />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Qualification
                        </label>
                                                 <input
                           type="text"
                           name="qualification"
                           defaultValue={editingUser.teacher_profile?.qualification || ''}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                         />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Experience (Years)
                        </label>
                                                 <input
                           type="number"
                           name="experience_years"
                           min="0"
                           max="50"
                           defaultValue={editingUser.teacher_profile?.experience_years || 0}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                         />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditForm(false);
                      setEditingUser(null);
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Update User
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        

        {/* User Statistics */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <h3 className="text-lg font-medium text-gray-900">User Statistics</h3>
            </div>
            <div className="flex space-x-4 text-sm text-gray-600">
              <span>Students: {getRoleCount('student')}</span>
              <span>Teachers: {getRoleCount('teacher')}</span>
              <span>HODs: {getRoleCount('hod')}</span>
              <span>Admins: {getRoleCount('admin')}</span>
            </div>
          </div>
        </div>

        {/* Grouped Users Display */}
        <div className="space-y-6">
          {Object.entries(getGroupedUsers()).map(([role, roleUsers]) => {
            if (roleUsers.length === 0) return null;
            
            return (
              <div key={role} className="bg-white rounded-lg shadow overflow-hidden">
                {/* Group Header */}
                <div 
                  className="px-6 py-4 border-b border-gray-200 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => toggleGroup(role)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${getRoleBadgeColor(role)}`}></div>
                      <h3 className="text-lg font-medium text-gray-900">
                        {getRoleDisplayName(role)} ({roleUsers.length})
                      </h3>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">
                        {expandedGroups[role] ? 'Collapse' : 'Expand'}
                      </span>
                      <svg 
                        className={`w-5 h-5 text-gray-500 transition-transform ${expandedGroups[role] ? 'rotate-180' : ''}`}
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Group Content */}
                {expandedGroups[role] && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            User
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Department
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Details
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Contact
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                                                     <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                             Action
                           </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {roleUsers.map((user) => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10">
                                  <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                    <span className="text-sm font-medium text-gray-700">
                                      {user.user.first_name.charAt(0)}{user.user.last_name.charAt(0)}
                                    </span>
                                  </div>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">
                                    {user.user.first_name} {user.user.last_name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    @{user.user.username}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.department?.name || user.student_profile?.department?.name || user.teacher_profile?.department?.name || 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.role === 'student' && (
                                <div>
                                  <div className="font-medium">Student ID: {user.student_profile?.student_id || 'N/A'}</div>
                                  <div className="text-gray-500">Semester: {user.student_profile?.semester || 'N/A'}</div>
                                  <div className="text-gray-500">Batch: {user.student_profile?.batch_year || 'N/A'}</div>
                                </div>
                              )}
                              {user.role === 'teacher' && (
                                <div>
                                  <div className="font-medium">Employee ID: {user.teacher_profile?.employee_id || 'N/A'}</div>
                                  <div className="text-gray-500">Experience: {user.teacher_profile?.experience_years || 'N/A'} years</div>
                                  <div className="text-gray-500">Qualification: {user.teacher_profile?.qualification || 'N/A'}</div>
                                </div>
                              )}
                              {user.role === 'hod' && (
                                <div>
                                  <div className="font-medium">HOD ID: {user.id}</div>
                                  <div className="text-gray-500">Department: {user.department?.name || 'N/A'}</div>
                                </div>
                              )}
                              {user.role === 'admin' && (
                                <div>
                                  <div className="font-medium">Admin ID: {user.id}</div>
                                  <div className="text-gray-500">System Access</div>
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <div>{user.user?.email || 'N/A'}</div>
                              <div className="text-gray-500">{user.phone || 'N/A'}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                                Active
                              </span>
                            </td>
                                                                                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                               <div className="flex space-x-2 justify-end">
                                 <button
                                   onClick={() => handleEdit(user)}
                                   className="text-blue-600 hover:text-blue-900"
                                 >
                                   Edit
                                 </button>
                                 <button
                                   onClick={() => handleDelete(user.id)}
                                   className="text-red-600 hover:text-red-900"
                                 >
                                   Delete
                                 </button>
                               </div>
                             </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
