# Campus Cloud - Comprehensive Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Backend (Django)](#backend-django)
6. [Frontend (React)](#frontend-react)
7. [Features](#features)
8. [User Roles & Permissions](#user-roles--permissions)
9. [API Documentation](#api-documentation)
10. [Setup Instructions](#setup-instructions)
11. [Database Schema](#database-schema)
12. [Key Components](#key-components)
13. [Development Workflow](#development-workflow)
14. [Deployment](#deployment)

## Project Overview

**Campus Cloud** is a comprehensive campus management system designed to streamline academic operations in educational institutions. It provides a modern, web-based platform for managing students, teachers, courses, assignments, leave requests, messaging, and notifications.

### Key Features
- **Multi-role User Management**: Admin, HOD, Teacher, and Student roles
- **Course & Subject Management**: Complete academic structure management
- **Assignment System**: Create, submit, and grade assignments
- **Leave Management**: Request and approve leave with balance tracking
- **Messaging System**: Internal communication between users
- **Notification System**: Real-time notifications for various events
- **Dashboard Analytics**: Role-specific dashboards with statistics

## Architecture

The project follows a **client-server architecture** with:

- **Backend**: Django REST API (Python)
- **Frontend**: React SPA (JavaScript)
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: JWT-based authentication

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│    │  Django Backend │    │   SQLite/PostgreSQL│
│                 │◄──►│                 │◄──►│                 │
│  - User Interface│    │  - REST API     │    │  - Data Storage │
│  - State Management│  │  - Business Logic│   │  - Relationships│
│  - Routing       │    │  - Authentication│   │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Technology Stack

### Backend
- **Framework**: Django 5.2.4
- **API**: Django REST Framework
- **Authentication**: JWT (JSON Web Tokens)
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **CORS**: django-cors-headers
- **Python**: 3.8+

### Frontend
- **Framework**: React 19.1.0
- **Build Tool**: Vite 7.0.4
- **Routing**: React Router DOM 7.7.1
- **HTTP Client**: Axios 1.11.0
- **Styling**: Tailwind CSS 3.4.1
- **State Management**: React Context API
- **Node.js**: 16+

## Project Structure

```
CAMPUS_CLOUD/
├── campuscloud_backend/          # Django Backend
│   ├── accounts/                 # User management app
│   ├── courses/                  # Course & assignment management
│   ├── leave/                    # Leave request system
│   ├── message/                  # Messaging system
│   ├── notifications/            # Notification system
│   ├── campuscloud_backend/      # Django project settings
│   └── manage.py                 # Django management script
├── campuscloud_frontend/         # React Frontend
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   ├── pages/                # Page components
│   │   ├── contexts/             # React contexts
│   │   ├── services/             # API services
│   │   └── utils/                # Utility functions
│   ├── public/                   # Static assets
│   └── package.json              # Frontend dependencies
└── CAMPUS_CLOUD_USER_DATA.md     # Project documentation
```

## Backend (Django)

### Apps Overview

#### 1. Accounts App (`accounts/`)
**Purpose**: User management and authentication

**Key Models**:
- `UserProfile`: Extended user profile with role-based information
- `Department`: Academic departments with HOD assignments
- `StudentProfile`: Student-specific information
- `TeacherProfile`: Teacher-specific information

**Features**:
- JWT-based authentication
- Role-based user management
- Department management
- User profile management

#### 2. Courses App (`courses/`)
**Purpose**: Academic course and assignment management

**Key Models**:
- `Course`: Academic courses with department association
- `Subject`: Subjects within courses
- `StudentEnrollment`: Student-course enrollments
- `Assignment`: Course assignments
- `AssignmentSubmission`: Student assignment submissions

**Features**:
- Course creation and management
- Subject assignment to teachers
- Assignment creation and submission
- Grading system
- Enrollment management

#### 3. Leave App (`leave/`)
**Purpose**: Leave request and approval system

**Key Models**:
- `LeaveRequest`: Leave applications
- `LeaveBalance`: User leave balance tracking

**Features**:
- Multiple leave types (sick, casual, annual, emergency)
- Leave balance tracking
- Approval workflow
- Leave analytics

#### 4. Message App (`message/`)
**Purpose**: Internal messaging system

**Key Models**:
- `Message`: Individual messages
- `MessageThread`: Conversation threads

**Features**:
- User-to-user messaging
- Message threading
- Read/unread status
- Message history

#### 5. Notifications App (`notifications/`)
**Purpose**: System-wide notification system

**Key Models**:
- `Notification`: System notifications
- `UserNotification`: User-specific notification instances
- `NotificationTemplate`: Reusable notification templates

**Features**:
- Role-based notifications
- Department-specific notifications
- Notification templates
- Read/unread tracking

### Django Settings

**Key Configuration**:
- **Database**: SQLite for development
- **CORS**: Enabled for frontend communication
- **JWT**: Token-based authentication
- **REST Framework**: API serialization and viewsets
- **Installed Apps**: All custom apps + Django defaults

## Frontend (React)

### Architecture Overview

The frontend follows a **component-based architecture** with:

- **Context API**: Global state management
- **React Router**: Client-side routing
- **Axios**: HTTP client for API communication
- **Tailwind CSS**: Utility-first styling

### Key Components

#### 1. Authentication System
- `AuthContext`: Global authentication state
- `LoginPage`: User login interface
- `SignupPage`: User registration
- `ProtectedRoute`: Route protection based on authentication

#### 2. Dashboard System
- `DashboardPage`: Main dashboard with role-based content
- `AdminDashboard`: Admin-specific dashboard
- `HODDashboard`: HOD-specific dashboard
- `TeacherDashboard`: Teacher-specific dashboard
- `StudentDashboard`: Student-specific dashboard

#### 3. Navigation
- `Header`: Top navigation bar
- `Sidebar`: Side navigation menu
- `AppInitializer`: Application initialization

#### 4. Page Components
- **Admin Pages**: User management, department management, statistics
- **Teacher Pages**: Assignment management, messaging, subjects
- **Student Pages**: Course enrollment, assignment submission, messaging
- **HOD Pages**: Department management, student/teacher oversight

### State Management

**Context Providers**:
- `AuthProvider`: Authentication state and user information
- `AppInitializer`: Application initialization and setup

**State Structure**:
```javascript
{
  user: {
    id: number,
    username: string,
    role: string,
    profile: object
  },
  isAuthenticated: boolean,
  loading: boolean
}
```

## Features

### 1. User Management
- **Multi-role System**: Admin, HOD, Teacher, Student
- **Profile Management**: Extended user profiles with role-specific data
- **Department Assignment**: Users assigned to academic departments
- **Authentication**: JWT-based secure authentication

### 2. Academic Management
- **Course Management**: Create and manage academic courses
- **Subject Management**: Organize subjects within courses
- **Enrollment System**: Student course enrollment tracking
- **Assignment System**: Create, submit, and grade assignments

### 3. Leave Management
- **Leave Types**: Sick, casual, annual, emergency leave
- **Balance Tracking**: Automatic leave balance management
- **Approval Workflow**: Role-based leave approval
- **Analytics**: Leave statistics and reports

### 4. Communication
- **Messaging System**: Internal user-to-user messaging
- **Notification System**: System-wide notifications
- **Role-based Targeting**: Target notifications by role/department

### 5. Analytics & Reporting
- **Dashboard Statistics**: Role-specific analytics
- **User Statistics**: User count and distribution
- **Academic Analytics**: Course and enrollment statistics
- **Leave Analytics**: Leave request statistics

## User Roles & Permissions

### 1. Admin
**Capabilities**:
- Manage all users (create, update, delete)
- Manage departments
- View system-wide statistics
- Approve leave requests
- Send system notifications

**Access**:
- User management interface
- Department management
- System statistics dashboard
- Leave approval interface

### 2. HOD (Head of Department)
**Capabilities**:
- Manage department teachers and students
- Approve leave requests for department members
- View department-specific statistics
- Send department notifications

**Access**:
- Department dashboard
- Teacher/student management
- Leave approval interface
- Department statistics

### 3. Teacher
**Capabilities**:
- Create and manage assignments
- Grade student submissions
- Send messages to students
- View teaching subjects
- Request leave

**Access**:
- Assignment management interface
- Grading interface
- Messaging system
- Subject dashboard

### 4. Student
**Capabilities**:
- Enroll in courses
- Submit assignments
- Send messages to teachers
- Request leave
- View academic progress

**Access**:
- Course enrollment interface
- Assignment submission
- Messaging system
- Academic dashboard

## API Documentation

### Authentication Endpoints
```
POST /api/accounts/login/          # User login
POST /api/accounts/register/       # User registration
POST /api/accounts/token/refresh/  # Token refresh
GET  /api/accounts/dashboard/      # Dashboard data
```

### User Management Endpoints
```
GET    /api/accounts/admin/users/      # Get all users (Admin)
POST   /api/accounts/admin/users/      # Create user (Admin)
PUT    /api/accounts/admin/users/{id}/ # Update user (Admin)
DELETE /api/accounts/admin/users/{id}/ # Delete user (Admin)
```

### Course Management Endpoints
```
GET  /api/courses/                    # Get all courses
GET  /api/courses/subjects/           # Get all subjects
GET  /api/courses/assignments/        # Get assignments
POST /api/courses/assignments/        # Create assignment
```

### Leave Management Endpoints
```
GET  /api/leave/                      # Get leave requests
POST /api/leave/                      # Create leave request
POST /api/leave/{id}/approve/         # Approve/reject leave
GET  /api/leave/balance/              # Get leave balance
```

### Messaging Endpoints
```
GET  /api/messages/                   # Get messages
POST /api/messages/send/              # Send message
GET  /api/messages/inbox/             # Get inbox
POST /api/messages/{id}/read/         # Mark as read
```

### Notification Endpoints
```
GET  /api/notifications/              # Get notifications
POST /api/notifications/send/         # Send notification
GET  /api/notifications/user/         # Get user notifications
POST /api/notifications/{id}/read/    # Mark as read
```

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- Git

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd campuscloud_backend
   ```

2. **Create virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run migrations**:
   ```bash
   python manage.py migrate
   ```

5. **Create superuser**:
   ```bash
   python manage.py createsuperuser
   ```

6. **Run development server**:
   ```bash
   python manage.py runserver
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd campuscloud_frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

### Database Setup

1. **Run initial migrations**:
   ```bash
   python manage.py migrate
   ```

2. **Load sample data** (optional):
   ```bash
   python manage.py setup_data
   ```

3. **Create test users** (optional):
   ```bash
   python manage.py populate_users
   ```

## Database Schema

### Core Relationships

```
User (Django Auth)
├── UserProfile (OneToOne)
│   ├── StudentProfile (OneToOne) - if role=student
│   └── TeacherProfile (OneToOne) - if role=teacher
├── Department (ForeignKey) - for HOD
├── LeaveRequest (ForeignKey) - as applicant
├── Message (ForeignKey) - as sender/receiver
└── Notification (ForeignKey) - as creator

Department
├── UserProfile (ForeignKey) - HOD
├── Course (ForeignKey)
├── StudentProfile (ForeignKey)
└── TeacherProfile (ForeignKey)

Course
├── Subject (ForeignKey)
└── StudentEnrollment (ForeignKey)

Subject
├── Assignment (ForeignKey)
└── UserProfile (ForeignKey) - teacher

Assignment
└── AssignmentSubmission (ForeignKey)

LeaveRequest
├── UserProfile (ForeignKey) - applicant
└── UserProfile (ForeignKey) - approver

Message
├── UserProfile (ForeignKey) - sender
└── UserProfile (ForeignKey) - receiver

Notification
├── UserProfile (ForeignKey) - creator
└── Department (ForeignKey) - target department
```

### Key Model Fields

#### UserProfile
- `user`: OneToOne to Django User
- `role`: Choices (admin, hod, teacher, student)
- `phone`, `address`, `date_of_birth`: Personal info
- `profile_picture`: Image upload

#### Department
- `name`, `code`: Department identification
- `hod`: ForeignKey to UserProfile (HOD)
- `description`: Department description

#### Course
- `name`, `code`: Course identification
- `department`: ForeignKey to Department
- `duration_years`, `total_semesters`: Course structure
- `is_active`: Course status

#### Assignment
- `subject`: ForeignKey to Subject
- `title`, `description`: Assignment details
- `due_date`: Submission deadline
- `total_marks`: Maximum marks
- `created_by`: ForeignKey to UserProfile

#### LeaveRequest
- `applicant`: ForeignKey to UserProfile
- `leave_type`: Choices (sick, casual, annual, emergency)
- `start_date`, `end_date`: Leave period
- `status`: Choices (pending, approved, rejected, cancelled)
- `approver`: ForeignKey to UserProfile (approver)

## Key Components

### 1. Authentication System
- **JWT Tokens**: Secure authentication with refresh tokens
- **Role-based Access**: Different interfaces based on user role
- **Protected Routes**: Automatic redirection for unauthenticated users

### 2. Dashboard System
- **Role-specific Dashboards**: Different views for each user role
- **Real-time Statistics**: Live data from backend APIs
- **Quick Actions**: Common tasks accessible from dashboard

### 3. Assignment Management
- **Teacher Interface**: Create, edit, delete assignments
- **Student Interface**: View and submit assignments
- **Grading System**: Mark assignments with feedback
- **Due Date Tracking**: Automatic late submission detection

### 4. Leave Management
- **Balance Tracking**: Automatic leave balance updates
- **Approval Workflow**: Role-based approval system
- **Leave Types**: Multiple leave categories
- **Analytics**: Leave statistics and reports

### 5. Messaging System
- **User-to-user Messaging**: Direct communication
- **Message Threading**: Organized conversations
- **Read Status**: Track message read status
- **Real-time Updates**: Live message notifications

## Development Workflow

### 1. Backend Development
- **Model Changes**: Update models and run migrations
- **API Development**: Create serializers and views
- **Testing**: Use Django's testing framework
- **Documentation**: Update API documentation

### 2. Frontend Development
- **Component Development**: Create reusable components
- **State Management**: Use Context API for global state
- **API Integration**: Connect to backend endpoints
- **Styling**: Use Tailwind CSS for consistent design

### 3. Testing Strategy
- **Backend Testing**: Unit tests for models and APIs
- **Frontend Testing**: Component testing with React Testing Library
- **Integration Testing**: End-to-end testing
- **Manual Testing**: User acceptance testing

### 4. Code Quality
- **Linting**: ESLint for JavaScript/React
- **Formatting**: Prettier for code formatting
- **Git Workflow**: Feature branches and pull requests
- **Documentation**: Inline code documentation

## Deployment

### Production Considerations

#### Backend Deployment
- **Database**: PostgreSQL for production
- **Environment Variables**: Secure configuration management
- **Static Files**: Configure static file serving
- **Security**: HTTPS, CORS configuration, secret key management

#### Frontend Deployment
- **Build Process**: Optimized production build
- **Static Hosting**: Deploy to CDN or static hosting
- **Environment Configuration**: API endpoint configuration
- **Performance**: Code splitting and optimization

#### Deployment Options
1. **Traditional VPS**: Manual server setup
2. **Cloud Platforms**: AWS, Google Cloud, Azure
3. **Containerization**: Docker with docker-compose
4. **Platform as a Service**: Heroku, Railway, Render

### Environment Configuration

#### Backend Environment Variables
```bash
DEBUG=False
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://user:pass@host:port/db
ALLOWED_HOSTS=your-domain.com
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.com
```

#### Frontend Environment Variables
```bash
VITE_API_BASE_URL=https://your-backend-domain.com
VITE_APP_NAME=Campus Cloud
```

## Conclusion

Campus Cloud is a comprehensive, modern campus management system that provides a complete solution for educational institutions. With its modular architecture, role-based access control, and extensive feature set, it offers a scalable and maintainable platform for managing academic operations.

The project demonstrates best practices in:
- **Full-stack development** with Django and React
- **API design** with RESTful principles
- **Authentication and authorization** with JWT
- **Database design** with proper relationships
- **User experience** with responsive design
- **Code organization** with clear separation of concerns

This documentation provides a complete overview of the project structure, features, and implementation details, serving as a comprehensive guide for developers, administrators, and stakeholders.
