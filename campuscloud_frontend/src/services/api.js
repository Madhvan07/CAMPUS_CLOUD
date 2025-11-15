import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('API Request - URL:', config.url);
    console.log('API Request - Token exists:', !!token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('API Request - Authorization header set');
    } else {
      console.log('API Request - No token found');
    }
    return config;
  },
  (error) => {
    console.error('API Request - Interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => {
    console.log('API Response - Status:', response.status);
    console.log('API Response - URL:', response.config.url);
    return response;
  },
  async (error) => {
    console.error('API Response - Error:', error.response?.status, error.response?.data);
    console.error('API Response - URL:', error.config?.url);
    
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log('API Response - Attempting token refresh...');
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(`${API_BASE_URL}/api/accounts/token/refresh/`, {
          refresh: refreshToken,
        });
        
        localStorage.setItem('token', response.data.access);
        originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
        
        return api(originalRequest);
      } catch (refreshError) {
        console.error('API Response - Token refresh failed:', refreshError);
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        window.location.href = '/';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Authentication
export const loginUser = async (username, password) => {
  console.log('API loginUser - Making login request for:', username);
  try {
    const response = await api.post('/api/accounts/login/', { username, password });
    console.log('API loginUser - Response received:', response.data);
    console.log('API loginUser - Access token:', response.data.access ? 'received' : 'missing');
    console.log('API loginUser - Refresh token:', response.data.refresh ? 'received' : 'missing');
    return response.data;
  } catch (error) {
    console.error('API loginUser - Error:', error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const registerUser = async (userData) => {
  const response = await api.post('/api/accounts/register/', userData);
  return response.data;
};

export const getDashboardData = async () => {
  console.log('API getDashboardData - Making dashboard request');
  console.log('API getDashboardData - Current token:', localStorage.getItem('token') ? 'exists' : 'missing');
  try {
    const response = await api.get('/api/accounts/dashboard/');
    console.log('API getDashboardData - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getDashboardData - Dashboard API Error:", error.response?.data);
    console.error("API getDashboardData - Error status:", error.response?.status);
    console.error("API getDashboardData - Full error:", error);
    throw error.response?.data || error;
  }
};

// User Management APIs
export const getUserProfile = async () => {
  try {
    const response = await api.get('/api/accounts/profile/');
    return response.data;
  } catch (error) {
    console.error("Profile API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const updateUserProfile = async (profileData) => {
  try {
    const response = await api.patch('/api/profile/', profileData);
    return response.data;
  } catch (error) {
    console.error("Update Profile API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

// Department APIs
export const getDepartments = async () => {
  try {
    const response = await api.get('/api/accounts/departments/');
    return response.data;
  } catch (error) {
    console.error("Departments API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

// Student APIs
export const getStudents = async () => {
  try {
    const response = await api.get('/api/accounts/students/');
    return response.data;
  } catch (error) {
    console.error("Students API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

// Teacher APIs
export const getTeachers = async () => {
  try {
    const response = await api.get('/api/accounts/teachers/');
    return response.data;
  } catch (error) {
    console.error("Teachers API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};



// Leave Management APIs
export const getLeaveRequests = async (params = {}) => {
  try {
    const response = await api.get('/api/leave/', { params });
    return response.data;
  } catch (error) {
    console.error("Leave Requests API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const createLeaveRequest = async (leaveData) => {
  try {
    const response = await api.post('/api/leave/', leaveData);
    return response.data;
  } catch (error) {
    console.error("Create Leave Request API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const approveLeaveRequest = async (leaveId, action, remarks = '') => {
  try {
    const response = await api.post(`/api/leave/${leaveId}/approve/`, {
      action,
      remarks,
    });
    return response.data;
  } catch (error) {
    console.error("Approve Leave Request API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const getLeaveBalance = async () => {
  try {
    const response = await api.get('/api/leave/balance/');
    return response.data;
  } catch (error) {
    console.error("Leave Balance API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const getLeaveAnalytics = async (params = {}) => {
  try {
    const response = await api.get('/api/leave/analytics/', { params });
    return response.data;
  } catch (error) {
    console.error("Leave Analytics API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

// Course and Assignment APIs
export const getCourses = async () => {
  try {
    const response = await api.get('/api/courses/');
    return response.data;
  } catch (error) {
    console.error("Courses API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const getSubjects = async () => {
  try {
    console.log('Making subjects API request...');
    const response = await api.get('/api/courses/subjects/');
    console.log('Subjects API response:', response);
    return response.data;
  } catch (error) {
    console.error("Subjects API Error:", error.response?.data);
    console.error("Subjects API Error Status:", error.response?.status);
    console.error("Subjects API Error Headers:", error.response?.headers);
    throw error.response?.data || error;
  }
};

export const getAssignments = async () => {
  try {
    const response = await api.get('/api/courses/assignments/');
    return response.data;
  } catch (error) {
    console.error("Assignments API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};



// Messaging APIs
export const getMessages = async () => {
  try {
    const response = await api.get('/api/messages/');
    return response.data;
  } catch (error) {
    console.error("Messages API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const sendMessage = async (messageData) => {
  try {
    const response = await api.post('/api/messages/send/', messageData);
    return response.data;
  } catch (error) {
    console.error("Send Message API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const getMessageInbox = async () => {
  try {
    const response = await api.get('/api/messages/inbox/');
    return response.data;
  } catch (error) {
    console.error("Message Inbox API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const markMessageRead = async (messageId) => {
  try {
    const response = await api.post(`/api/messages/${messageId}/read/`);
    return response.data;
  } catch (error) {
    console.error("Mark Message Read API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

// Notification APIs
export const getNotifications = async () => {
  try {
    const response = await api.get('/api/notifications/');
    return response.data;
  } catch (error) {
    console.error("Notifications API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const getUserNotifications = async () => {
  try {
    const response = await api.get('/api/notifications/user/');
    return response.data;
  } catch (error) {
    console.error("User Notifications API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const markNotificationRead = async (notificationId) => {
  try {
    const response = await api.post(`/api/notifications/${notificationId}/read/`);
    return response.data;
  } catch (error) {
    console.error("Mark Notification Read API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

export const sendNotification = async (notificationData) => {
  try {
    const response = await api.post('/api/notifications/send/', notificationData);
    return response.data;
  } catch (error) {
    console.error("Send Notification API Error:", error.response?.data);
    throw error.response?.data || error;
  }
};

// Student-specific API calls
export const getStudentCourses = async () => {
  try {
    const response = await api.get('/api/courses/student-courses/');
    return response.data;
  } catch (error) {
    console.error("API getStudentCourses - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getAvailableCourses = async () => {
  try {
    const response = await api.get('/api/courses/available-courses/');
    return response.data;
  } catch (error) {
    console.error("API getAvailableCourses - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const enrollCourse = async (courseId, currentSemester = 1) => {
  try {
    const response = await api.post('/api/courses/enroll/', {
      course: courseId,
      current_semester: currentSemester
    });
    return response.data;
  } catch (error) {
    console.error("API enrollCourse - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const unenrollCourse = async (enrollmentId) => {
  try {
    const response = await api.post(`/api/courses/unenroll/${enrollmentId}/`);
    return response.data;
  } catch (error) {
    console.error("API unenrollCourse - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getStudentAssignments = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    // Add filters to query parameters
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    const url = `/api/courses/assignments/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("API getStudentAssignments - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getStudentMessages = async () => {
  try {
    const response = await api.get('/api/messages/student-messages/');
    return response.data;
  } catch (error) {
    console.error("API getStudentMessages - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const sendStudentMessage = async (receiverId, content) => {
  try {
    const response = await api.post('/api/messages/send/', {
      receiver_id: receiverId,
      content: content
    });
    return response.data;
  } catch (error) {
    console.error("API sendStudentMessage - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

// Teacher Assignment APIs
export const getTeacherAssignments = async (filters = {}) => {
  try {
    console.log('API getTeacherAssignments - Making request with filters:', filters);
    const params = new URLSearchParams();
    
    // Add filters to query parameters
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    const url = `/api/courses/assignments/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await api.get(url);
    console.log('API getTeacherAssignments - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getTeacherAssignments - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const createAssignment = async (assignmentData) => {
  try {
    console.log('API createAssignment - Making request with data:', assignmentData);
    
    // Handle file upload
    const formData = new FormData();
    Object.keys(assignmentData).forEach(key => {
      if (assignmentData[key] !== null && assignmentData[key] !== undefined) {
        if (key === 'attachment' && assignmentData[key] instanceof File) {
          formData.append(key, assignmentData[key]);
        } else {
          formData.append(key, assignmentData[key]);
        }
      }
    });
    
    const response = await api.post('/api/courses/assignments/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('API createAssignment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API createAssignment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const updateAssignment = async (assignmentId, assignmentData) => {
  try {
    console.log('API updateAssignment - Making request with data:', assignmentData);
    
    // Handle file upload
    const formData = new FormData();
    Object.keys(assignmentData).forEach(key => {
      if (assignmentData[key] !== null && assignmentData[key] !== undefined) {
        if (key === 'attachment' && assignmentData[key] instanceof File) {
          formData.append(key, assignmentData[key]);
        } else {
          formData.append(key, assignmentData[key]);
        }
      }
    });
    
    const response = await api.put(`/api/courses/assignments/${assignmentId}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('API updateAssignment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API updateAssignment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const deleteAssignment = async (assignmentId) => {
  try {
    console.log('API deleteAssignment - Making request for ID:', assignmentId);
    const response = await api.delete(`/api/courses/assignments/${assignmentId}/`);
    console.log('API deleteAssignment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API deleteAssignment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getAssignmentSubmissions = async (assignmentId) => {
  try {
    console.log('API getAssignmentSubmissions - Making request for assignment:', assignmentId);
    const response = await api.get(`/api/courses/submissions/?assignment=${assignmentId}`);
    console.log('API getAssignmentSubmissions - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getAssignmentSubmissions - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

// Student Assignment Submission APIs
export const submitAssignment = async (assignmentId, submissionData) => {
  try {
    console.log('API submitAssignment - Making request for assignment:', assignmentId, 'with data:', submissionData);
    
    // Handle file upload
    const formData = new FormData();
    formData.append('assignment', assignmentId);
    
    Object.keys(submissionData).forEach(key => {
      if (submissionData[key] !== null && submissionData[key] !== undefined) {
        if (key === 'attachment' && submissionData[key] instanceof File) {
          formData.append(key, submissionData[key]);
        } else {
          formData.append(key, submissionData[key]);
        }
      }
    });
    
    const response = await api.post('/api/courses/submissions/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('API submitAssignment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API submitAssignment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const updateSubmission = async (submissionId, submissionData) => {
  try {
    console.log('API updateSubmission - Making request for submission:', submissionId, 'with data:', submissionData);
    
    // Handle file upload
    const formData = new FormData();
    Object.keys(submissionData).forEach(key => {
      if (submissionData[key] !== null && submissionData[key] !== undefined) {
        if (key === 'attachment' && submissionData[key] instanceof File) {
          formData.append(key, submissionData[key]);
        } else {
          formData.append(key, submissionData[key]);
        }
      }
    });
    
    const response = await api.put(`/api/courses/submissions/${submissionId}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('API updateSubmission - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API updateSubmission - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const gradeSubmission = async (submissionId, marks, feedback) => {
  try {
    console.log('API gradeSubmission - Grading submission:', submissionId, 'marks:', marks, 'feedback:', feedback);
    const response = await api.patch(`/api/courses/submissions/${submissionId}/`, {
      marks_obtained: marks,
      feedback: feedback
    });
    console.log('API gradeSubmission - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API gradeSubmission - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

// New API functions for Phase 1 enhancements
export const getAssignmentFilters = async () => {
  try {
    const [subjectsResponse, coursesResponse] = await Promise.all([
      api.get('/api/courses/subjects/'),
      api.get('/api/courses/')
    ]);
    
    return {
      subjects: subjectsResponse.data,
      courses: coursesResponse.data,
      statuses: [
        { value: 'draft', label: 'Draft' },
        { value: 'published', label: 'Published' },
        { value: 'archived', label: 'Archived' }
      ],
      priorities: [
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' }
      ]
    };
  } catch (error) {
    console.error("API getAssignmentFilters - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const downloadAssignmentAttachment = async (attachmentUrl) => {
  try {
    const response = await api.get(attachmentUrl, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    console.error("API downloadAssignmentAttachment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

// Admin APIs
export const getAdminUsers = async () => {
  try {
    console.log('API getAdminUsers - Making request');
    const response = await api.get('/api/accounts/admin/users/');
    console.log('API getAdminUsers - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getAdminUsers - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getAdminUsersByRole = async (role, departmentId = null) => {
  try {
    console.log('API getAdminUsersByRole - Making request for role:', role, 'department:', departmentId);
    let url = `/api/accounts/admin/users/?role=${role}`;
    if (departmentId) {
      url += `&department=${departmentId}`;
    }
    const response = await api.get(url);
    console.log('API getAdminUsersByRole - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getAdminUsersByRole - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getAdminTeachersByDepartment = async (departmentId) => {
  return getAdminUsersByRole('teacher', departmentId);
};

export const getAdminStudentsByDepartment = async (departmentId) => {
  return getAdminUsersByRole('student', departmentId);
};

// Get all subjects for batch generation
export const getAllSubjects = async () => {
  try {
    console.log('API getAllSubjects - Making request');
    const response = await api.get('/api/courses/subjects/');
    console.log('API getAllSubjects - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getAllSubjects - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getTeacherAssignedStudents = async (teacherId) => {
  try {
    console.log('API getTeacherAssignedStudents - Making request for teacher:', teacherId);
    const response = await api.get(`/api/courses/teacher/${teacherId}/students/`);
    console.log('API getTeacherAssignedStudents - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getTeacherAssignedStudents - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const createAdminUser = async (userData) => {
  try {
    console.log('API createAdminUser - Making request with data:', userData);
    const response = await api.post('/api/accounts/admin/users/', userData);
    console.log('API createAdminUser - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API createAdminUser - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const updateAdminUser = async (userId, userData) => {
  try {
    console.log('API updateAdminUser - Making request for user:', userId, 'with data:', userData);
    const response = await api.put(`/api/accounts/admin/users/${userId}/`, userData);
    console.log('API updateAdminUser - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API updateAdminUser - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const deleteAdminUser = async (userId) => {
  try {
    console.log('API deleteAdminUser - Making request for user:', userId);
    const response = await api.delete(`/api/accounts/admin/users/${userId}/`);
    console.log('API deleteAdminUser - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API deleteAdminUser - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const updateUser = async (userId, userData) => {
  try {
    console.log('API updateUser - Making request for user:', userId, 'with data:', userData);
    const response = await api.put(`/api/accounts/admin/users/${userId}/update/`, userData);
    console.log('API updateUser - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API updateUser - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getAdminStudents = async () => {
  try {
    console.log('API getAdminStudents - Making request');
    const response = await api.get('/api/accounts/admin/students/');
    console.log('API getAdminStudents - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getAdminStudents - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const createAdminStudent = async (studentData) => {
  try {
    console.log('API createAdminStudent - Making request with data:', studentData);
    const response = await api.post('/api/accounts/admin/students/', studentData);
    console.log('API createAdminStudent - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API createAdminStudent - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const updateAdminStudent = async (studentId, studentData) => {
  try {
    console.log('API updateAdminStudent - Making request for student:', studentId, 'with data:', studentData);
    const response = await api.put(`/api/accounts/admin/students/${studentId}/`, studentData);
    console.log('API updateAdminStudent - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API updateAdminStudent - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const deleteAdminStudent = async (studentId) => {
  try {
    console.log('API deleteAdminStudent - Making request for student:', studentId);
    const response = await api.delete(`/api/accounts/admin/students/${studentId}/`);
    console.log('API deleteAdminStudent - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API deleteAdminStudent - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getAdminTeachers = async () => {
  try {
    console.log('API getAdminTeachers - Making request');
    const response = await api.get('/api/accounts/admin/teachers/');
    console.log('API getAdminTeachers - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getAdminTeachers - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const createAdminTeacher = async (teacherData) => {
  try {
    console.log('API createAdminTeacher - Making request with data:', teacherData);
    const response = await api.post('/api/accounts/admin/teachers/', teacherData);
    console.log('API createAdminTeacher - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API createAdminTeacher - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const updateAdminTeacher = async (teacherId, teacherData) => {
  try {
    console.log('API updateAdminTeacher - Making request for teacher:', teacherId, 'with data:', teacherData);
    const response = await api.put(`/api/accounts/admin/teachers/${teacherId}/`, teacherData);
    console.log('API updateAdminTeacher - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API updateAdminTeacher - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const deleteAdminTeacher = async (teacherId) => {
  try {
    console.log('API deleteAdminTeacher - Making request for teacher:', teacherId);
    const response = await api.delete(`/api/accounts/admin/teachers/${teacherId}/`);
    console.log('API deleteAdminTeacher - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API deleteAdminTeacher - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getAdminDepartments = async () => {
  try {
    console.log('API getAdminDepartments - Making request');
    const response = await api.get('/api/accounts/admin/departments/');
    console.log('API getAdminDepartments - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getAdminDepartments - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const createAdminDepartment = async (departmentData) => {
  try {
    console.log('API createAdminDepartment - Making request with data:', departmentData);
    const response = await api.post('/api/accounts/admin/departments/', departmentData);
    console.log('API createAdminDepartment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API createAdminDepartment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const updateAdminDepartment = async (departmentId, departmentData) => {
  try {
    console.log('API updateAdminDepartment - Making request for department:', departmentId, 'with data:', departmentData);
    const response = await api.put(`/api/accounts/admin/departments/${departmentId}/`, departmentData);
    console.log('API updateAdminDepartment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API updateAdminDepartment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const deleteAdminDepartment = async (departmentId) => {
  try {
    console.log('API deleteAdminDepartment - Making request for department:', departmentId);
    const response = await api.delete(`/api/accounts/admin/departments/${departmentId}/`);
    console.log('API deleteAdminDepartment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API deleteAdminDepartment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getAdminSystemStats = async () => {
  try {
    console.log('API getAdminSystemStats - Making request');
    const response = await api.get('/api/accounts/admin/stats/');
    console.log('API getAdminSystemStats - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getAdminSystemStats - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

// Batch User Generation API
export const generateBatchUsers = async (batchData) => {
  try {
    console.log('API generateBatchUsers - Making request with data:', batchData);
    const response = await api.post('/api/accounts/admin/generate-batch-users/', batchData);
    console.log('API generateBatchUsers - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API generateBatchUsers - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

// Student-Teacher Assignment APIs
export const getStudentTeacherAssignments = async () => {
  try {
    console.log('API getStudentTeacherAssignments - Making request');
    const response = await api.get('/api/courses/student-teacher-assignments/');
    console.log('API getStudentTeacherAssignments - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getStudentTeacherAssignments - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const createStudentTeacherAssignment = async (assignmentData) => {
  try {
    console.log('API createStudentTeacherAssignment - Making request with data:', assignmentData);
    const response = await api.post('/api/courses/student-teacher-assignments/', assignmentData);
    console.log('API createStudentTeacherAssignment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API createStudentTeacherAssignment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const deleteStudentTeacherAssignment = async (assignmentId) => {
  try {
    console.log('API deleteStudentTeacherAssignment - Making request for ID:', assignmentId);
    const response = await api.delete(`/api/courses/student-teacher-assignments/${assignmentId}/`);
    console.log('API deleteStudentTeacherAssignment - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API deleteStudentTeacherAssignment - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getTeacherStudents = async (teacherId) => {
  try {
    console.log('API getTeacherStudents - Making request for teacher ID:', teacherId);
    const response = await api.get(`/api/courses/teacher/${teacherId}/students/`);
    console.log('API getTeacherStudents - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getTeacherStudents - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const getStudentTeachers = async (studentId) => {
  try {
    console.log('API getStudentTeachers - Making request for student ID:', studentId);
    const response = await api.get(`/api/courses/student/${studentId}/teachers/`);
    console.log('API getStudentTeachers - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API getStudentTeachers - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};

export const bulkAssignStudents = async (bulkData) => {
  try {
    console.log('API bulkAssignStudents - Making request with data:', bulkData);
    const response = await api.post('/api/courses/bulk-assign-students/', bulkData);
    console.log('API bulkAssignStudents - Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error("API bulkAssignStudents - Error:", error.response?.data || error);
    throw error.response?.data || error;
  }
};
