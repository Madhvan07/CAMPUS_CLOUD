from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer, UserRegistrationSerializer
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import serializers, status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.utils import timezone
from datetime import datetime, timedelta
from .models import UserProfile, Department, StudentProfile, TeacherProfile
from .serializers import (
    UserProfileSerializer, DepartmentSerializer, 
    StudentProfileSerializer, TeacherProfileSerializer, AdminUserSerializer
)
from leave.models import LeaveRequest
from message.models import Message
from notifications.models import Notification, UserNotification
from rest_framework.permissions import AllowAny
from courses.models import Course, Subject, Assignment
from django.shortcuts import render
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.db import transaction
from .models import UserProfile, Department, StudentProfile, TeacherProfile
from .serializers import UserRegistrationSerializer, UserProfileSerializer, DepartmentSerializer
import random
import string
from datetime import date, datetime
import re

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        print(f"Incoming Login Attempt: {request.data}")
        return super().post(request, *args, **kwargs)
    
    def validate(self, attrs):
        username = attrs.get("username")
        password = attrs.get("password")

        print(f"Serializer Received -> username: {username}, password: {password}")

        user = authenticate(username=username, password=password)
        print(f"Authenticate Result: {user}")

        if user is None:
            raise serializers.ValidationError('Invalid credentials')

        data = super().validate(attrs)
        return data

class UserRegistrationView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            try:
                user = serializer.save()
                return Response({
                    'message': 'User registered successfully',
                    'user_id': user.id,
                    'username': user.username
                }, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({
                    'error': str(e)
                }, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        print(f"DashboardView - User: {request.user.username}")
        user = request.user
        try:
            profile = user.profile
            role = profile.role
            print(f"DashboardView - Role: {role}")
            
            # Get user data with role-specific information
            user_data = {
                'id': user.id,
                'profile_id': profile.id,  # Add UserProfile ID
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role': role,
            }
            
            # Add role-specific data
            if role == 'teacher':
                try:
                    teacher_profile = profile.teacher_profile
                    user_data.update({
                        'employee_id': teacher_profile.employee_id,
                        'department': teacher_profile.department.name,
                        'qualification': teacher_profile.qualification,
                        'experience_years': teacher_profile.experience_years,
                    })
                except:
                    pass
            elif role == 'student':
                try:
                    student_profile = profile.student_profile
                    user_data.update({
                        'student_id': student_profile.student_id,
                        'department': student_profile.department.name,
                        'semester': student_profile.semester,
                    })
                except:
                    pass
            elif role == 'hod':
                try:
                    department = profile.department_hod.first()
                    if department:
                        user_data.update({
                            'department': department.name,
                        })
                except:
                    pass
            
            dashboard_data = {
                'user': user_data,
                'role': role,
                'stats': self.get_role_stats(profile, role),
                'recent_activities': self.get_recent_activities(profile, role),
                'notifications': self.get_notifications(profile),
            }
            
            return Response(dashboard_data)
        except UserProfile.DoesNotExist:
            return Response({'error': 'User profile not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def get_role_stats(self, profile, role):
        today = timezone.now().date()
        current_month = timezone.now().month
        current_year = timezone.now().year
        
        if role == 'admin':
            return {
                'total_students': UserProfile.objects.filter(role='student').count(),
                'total_teachers': UserProfile.objects.filter(role='teacher').count(),
                'total_departments': Department.objects.count(),
                'pending_leaves': LeaveRequest.objects.filter(status='pending').count(),
            }
        elif role == 'hod':
            department = profile.department_hod.first()
            if department:
                return {
                    'department_students': UserProfile.objects.filter(
                        role='student', 
                        student_profile__department=department
                    ).count(),
                    'department_teachers': UserProfile.objects.filter(
                        role='teacher', 
                        teacher_profile__department=department
                    ).count(),
                    'pending_leaves': LeaveRequest.objects.filter(
                        applicant__student_profile__department=department,
                        status='pending'
                    ).count(),
                }
        elif role == 'teacher':
            print(f"DashboardView - Calculating teacher stats for {profile.user.username}")
            try:
                total_subjects = profile.teaching_subjects.count()
                print(f"DashboardView - Total subjects: {total_subjects}")
            except Exception as e:
                print(f"DashboardView - Error calculating subjects: {e}")
                total_subjects = 0
                
            try:
                total_students = self.get_teacher_students_count(profile)
            except:
                total_students = 0
                
            try:
                pending_assignments = self.get_pending_assignments_count(profile)
            except:
                pending_assignments = 0
                
            try:
                unread_messages = Message.objects.filter(
                    receiver=profile, 
                    is_read=False
                ).count()
            except:
                unread_messages = 0
                
            return {
                'totalSubjects': total_subjects,
                'totalStudents': total_students,
                'pendingAssignments': pending_assignments,
                'unreadMessages': unread_messages,
            }
        elif role == 'student':
            return {
                'pending_assignments': self.get_student_pending_assignments_count(profile),
                'unread_messages': Message.objects.filter(
                    receiver=profile, 
                    is_read=False
                ).count(),
                'leave_balance': self.get_student_leave_balance(profile),
            }
        

    
    def get_recent_activities(self, profile, role):
        if role == 'admin':
            recent_leaves = LeaveRequest.objects.filter(
                created_at__gte=timezone.now() - timedelta(days=7)
            ).order_by('-created_at')[:5]
            
            return {
                'recent_leaves': [
                    {
                        'id': leave.id,
                        'applicant': {
                            'user': {
                                'first_name': leave.applicant.user.first_name,
                                'last_name': leave.applicant.user.last_name,
                            }
                        },
                        'leave_type': leave.leave_type,
                        'status': leave.status,
                        'created_at': leave.created_at.isoformat(),
                    }
                    for leave in recent_leaves
                ],
            }
        elif role == 'hod':
            department = profile.department_hod.first()
            if department:
                recent_leaves = LeaveRequest.objects.filter(
                    applicant__student_profile__department=department,
                    created_at__gte=timezone.now() - timedelta(days=7)
                ).order_by('-created_at')[:5]
                
                return {
                    'recent_leaves': [
                        {
                            'id': leave.id,
                            'applicant': {
                                'user': {
                                    'first_name': leave.applicant.user.first_name,
                                    'last_name': leave.applicant.user.last_name,
                                }
                            },
                            'leave_type': leave.leave_type,
                            'status': leave.status,
                            'created_at': leave.created_at.isoformat(),
                        }
                        for leave in recent_leaves
                    ],
                }
        elif role == 'student':
            return {
                'recent_assignments': self.get_student_recent_assignments(profile),
            }
        
        return {}
    
    def get_notifications(self, profile):
        notifications = UserNotification.objects.filter(
            user=profile,
            is_read=False
        ).order_by('-created_at')[:5]
        
        # Convert to serializable format
        return [
            {
                'id': notification.id,
                'title': notification.notification.title,
                'content': notification.notification.content,
                'type': notification.notification.notification_type,
                'priority': notification.notification.priority,
                'created_at': notification.created_at.isoformat(),
                'is_read': notification.is_read,
            }
            for notification in notifications
        ]
    
    def get_teacher_students_count(self, profile):
        # Count students enrolled in courses that have subjects taught by this teacher
        from courses.models import StudentEnrollment
        return StudentEnrollment.objects.filter(
            course__subjects__teacher=profile,
            is_active=True
        ).values('student').distinct().count()
    
    def get_pending_assignments_count(self, profile):
        from courses.models import Assignment, AssignmentSubmission
        # Count assignments that have submissions needing grading
        return AssignmentSubmission.objects.filter(
            assignment__created_by=profile,
            marks_obtained__isnull=True
        ).count()
    

    
    def get_student_pending_assignments_count(self, profile):
        from courses.models import Assignment, AssignmentSubmission
        # Get assignments from enrolled courses that haven't been submitted yet
        pending_assignments = Assignment.objects.filter(
            subject__course__enrollments__student=profile,
            subject__course__enrollments__is_active=True,
            due_date__gte=timezone.now()
        ).exclude(
            id__in=AssignmentSubmission.objects.filter(student=profile).values_list('assignment_id', flat=True)
        ).distinct()
        return pending_assignments.count()
    
    def get_student_leave_balance(self, profile):
        try:
            balance = profile.leave_balance
            return {
                'sick': balance.sick_leave_balance,
                'casual': balance.casual_leave_balance,
                'annual': balance.annual_leave_balance,
                'emergency': balance.emergency_leave_balance,
            }
        except:
            return {'sick': 0, 'casual': 0, 'annual': 0, 'emergency': 0}
    
    def get_student_recent_assignments(self, profile):
        from courses.models import Assignment
        return Assignment.objects.filter(
            subject__course__enrollments__student=profile,
            subject__course__enrollments__is_active=True
        ).distinct().order_by('-created_at')[:5]

class UserProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserProfileSerializer
    
    def get_object(self):
        return self.request.user.profile

class DepartmentListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = DepartmentSerializer
    queryset = Department.objects.all()

class StudentListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = StudentProfileSerializer
    
    def get_queryset(self):
        return StudentProfile.objects.all().select_related('user_profile__user', 'department')

class TeacherListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TeacherProfileSerializer
    
    def get_queryset(self):
        return TeacherProfile.objects.all().select_related('user_profile__user', 'department')

class AdminUserListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AdminUserSerializer
    
    def get_queryset(self):
        # Only admin can access this
        profile = self.request.user.profile
        if profile.role != 'admin':
            return UserProfile.objects.none()
        
        queryset = UserProfile.objects.all().select_related('user', 'student_profile', 'teacher_profile')
        
        # Filter by role if provided
        role = self.request.query_params.get('role', None)
        if role:
            queryset = queryset.filter(role=role)
        
        # Filter by department if provided
        department_id = self.request.query_params.get('department', None)
        if department_id:
            if role == 'student':
                queryset = queryset.filter(student_profile__department_id=department_id)
            elif role == 'teacher':
                queryset = queryset.filter(teacher_profile__department_id=department_id)
        
        return queryset
    
    def perform_create(self, serializer):
        profile = self.request.user.profile
        if profile.role != 'admin':
            raise PermissionError("Only admins can create users")
        serializer.save()

class AdminUserDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AdminUserSerializer
    
    def get_queryset(self):
        profile = self.request.user.profile
        if profile.role != 'admin':
            return UserProfile.objects.none()
        return UserProfile.objects.all().select_related('user', 'student_profile', 'teacher_profile')

class AdminStudentListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = StudentProfileSerializer
    
    def get_queryset(self):
        profile = self.request.user.profile
        if profile.role != 'admin':
            return StudentProfile.objects.none()
        return StudentProfile.objects.all().select_related('user_profile__user', 'department')
    
    def perform_create(self, serializer):
        profile = self.request.user.profile
        if profile.role != 'admin':
            raise PermissionError("Only admins can create students")
        serializer.save()

class AdminStudentDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = StudentProfileSerializer
    
    def get_queryset(self):
        profile = self.request.user.profile
        if profile.role != 'admin':
            return StudentProfile.objects.none()
        return StudentProfile.objects.all().select_related('user_profile__user', 'department')

class AdminTeacherListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TeacherProfileSerializer
    
    def get_queryset(self):
        profile = self.request.user.profile
        if profile.role != 'admin':
            return TeacherProfile.objects.none()
        return TeacherProfile.objects.all().select_related('user_profile__user', 'department')
    
    def perform_create(self, serializer):
        profile = self.request.user.profile
        if profile.role != 'admin':
            raise PermissionError("Only admins can create teachers")
        serializer.save()

class AdminTeacherDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TeacherProfileSerializer
    
    def get_queryset(self):
        profile = self.request.user.profile
        if profile.role != 'admin':
            return TeacherProfile.objects.none()
        return TeacherProfile.objects.all().select_related('user_profile__user', 'department')

class AdminDepartmentListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = DepartmentSerializer
    
    def get_queryset(self):
        profile = self.request.user.profile
        if profile.role != 'admin':
            return Department.objects.none()
        return Department.objects.all()
    
    def perform_create(self, serializer):
        profile = self.request.user.profile
        if profile.role != 'admin':
            raise PermissionError("Only admins can create departments")
        serializer.save()

class AdminDepartmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = DepartmentSerializer
    
    def get_queryset(self):
        profile = self.request.user.profile
        if profile.role != 'admin':
            return Department.objects.none()
        return Department.objects.all()

class AdminSystemStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        profile = request.user.profile
        if profile.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            stats = {
                'total_users': UserProfile.objects.count(),
                'total_students': UserProfile.objects.filter(role='student').count(),
                'total_teachers': UserProfile.objects.filter(role='teacher').count(),
                'total_hods': UserProfile.objects.filter(role='hod').count(),
                'total_departments': Department.objects.count(),
                'total_courses': Course.objects.count(),
                'total_subjects': Subject.objects.count(),
                'total_assignments': Assignment.objects.count(),
                'total_messages': Message.objects.count(),
                'pending_leaves': LeaveRequest.objects.filter(status='pending').count(),
                'recent_activities': {
                    'new_users_this_week': UserProfile.objects.filter(
                        created_at__gte=timezone.now() - timedelta(days=7)
                    ).count(),
                    'new_assignments_this_week': Assignment.objects.filter(
                        created_at__gte=timezone.now() - timedelta(days=7)
                    ).count(),
                    'new_messages_this_week': Message.objects.filter(
                        created_at__gte=timezone.now() - timedelta(days=7)
                    ).count(),
                }
            }
            return Response(stats)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_batch_users(request):
    """
    Generate multiple users with unique usernames, emails, and phone numbers
    """
    try:
        # Check if user has admin role
        if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
            return Response({'error': 'Access denied. Only administrators can generate batch users.'}, status=status.HTTP_403_FORBIDDEN)
        
        data = request.data
        user_type = data.get('user_type', 'student')  # student, teacher, or both
        count = data.get('count', 10)
        department_id = data.get('department_id')
        batch_year = data.get('batch_year', datetime.now().year)
        semester = data.get('semester', 1)
        

        
        # Validate inputs
        if count <= 0 or count > 100:  # Limit to 100 users at once
            return Response({'error': 'Count must be between 1 and 100'}, status=status.HTTP_400_BAD_REQUEST)
        
        if user_type != 'student':
            return Response({'error': 'User type must be student'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Get department
        try:
            department = Department.objects.get(id=department_id) if department_id else None
        except Department.DoesNotExist:
            return Response({'error': 'Department not found'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Get existing usernames, emails, and phone numbers to ensure uniqueness
        existing_usernames = set(User.objects.values_list('username', flat=True))
        existing_emails = set(User.objects.values_list('email', flat=True))
        existing_phones = set(UserProfile.objects.exclude(phone__isnull=True).exclude(phone='').values_list('phone', flat=True))
        existing_student_ids = set(StudentProfile.objects.values_list('student_id', flat=True))
        existing_employee_ids = set(TeacherProfile.objects.values_list('employee_id', flat=True))
        
        generated_users = []
        
        with transaction.atomic():
            if user_type == 'student':
                # Generate students
                for i in range(count):
                    user_data = generate_unique_user_data(
                        existing_usernames, existing_emails, existing_phones, 
                        existing_student_ids, 'student', department, batch_year, semester
                    )
                    
                    # Create user
                    user = User.objects.create_user(
                        username=user_data['username'],
                        email=user_data['email'],
                        password=user_data['password'],
                        first_name=user_data['first_name'],
                        last_name=user_data['last_name']
                    )
                    
                    # Create user profile
                    profile = UserProfile.objects.create(
                        user=user,
                        role='student',
                        phone=user_data['phone']
                    )
                    
                    # Create student profile
                    StudentProfile.objects.create(
                        user_profile=profile,
                        student_id=user_data['student_id'],
                        department=department,
                        semester=semester,
                        batch_year=batch_year,
                        enrollment_date=date.today()
                    )
                    
                    # Create leave balance for student
                    from leave.models import LeaveBalance
                    LeaveBalance.objects.create(
                        user=profile,
                        sick_leave_balance=15,
                        casual_leave_balance=12,
                        annual_leave_balance=30,
                        emergency_leave_balance=5
                    )
                    
                    # Update existing sets
                    existing_usernames.add(user_data['username'])
                    existing_emails.add(user_data['email'])
                    existing_phones.add(user_data['phone'])
                    existing_student_ids.add(user_data['student_id'])
                    
                    generated_users.append({
                        'username': user_data['username'],
                        'email': user_data['email'],
                        'password': user_data['password'],
                        'first_name': user_data['first_name'],
                        'last_name': user_data['last_name'],
                        'phone': user_data['phone'],
                        'student_id': user_data['student_id'],
                        'role': 'student'
                    })
            

        
        return Response({
            'message': f'Successfully generated {len(generated_users)} users',
            'users': generated_users
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_user(request, user_id):
    """
    Update user information by admin
    """
    try:
        # Check if user has admin role
        if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
            return Response({'error': 'Access denied. Only administrators can update users.'}, status=status.HTTP_403_FORBIDDEN)
        
        # Get user profile
        try:
            user_profile = UserProfile.objects.get(id=user_id)
        except UserProfile.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        
        data = request.data
        
        with transaction.atomic():
            # Update User model fields
            user = user_profile.user
            if 'first_name' in data:
                user.first_name = data['first_name']
            if 'last_name' in data:
                user.last_name = data['last_name']
            if 'email' in data:
                # Check if email is unique
                if User.objects.filter(email=data['email']).exclude(id=user.id).exists():
                    return Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)
                user.email = data['email']
            user.save()
            
            # Update UserProfile fields
            if 'phone' in data:
                # Check if phone is unique
                if UserProfile.objects.filter(phone=data['phone']).exclude(id=user_profile.id).exists():
                    return Response({'error': 'Phone number already exists'}, status=status.HTTP_400_BAD_REQUEST)
                user_profile.phone = data['phone']
            user_profile.save()
            
            # Update role-specific profiles
            if user_profile.role == 'student' and hasattr(user_profile, 'student_profile'):
                student_profile = user_profile.student_profile
                if 'student_id' in data:
                    # Check if student_id is unique
                    if StudentProfile.objects.filter(student_id=data['student_id']).exclude(id=student_profile.id).exists():
                        return Response({'error': 'Student ID already exists'}, status=status.HTTP_400_BAD_REQUEST)
                    student_profile.student_id = data['student_id']
                if 'semester' in data:
                    student_profile.semester = data['semester']
                if 'batch_year' in data:
                    student_profile.batch_year = data['batch_year']
                student_profile.save()
            
            elif user_profile.role == 'teacher' and hasattr(user_profile, 'teacher_profile'):
                teacher_profile = user_profile.teacher_profile
                if 'employee_id' in data:
                    # Check if employee_id is unique
                    if TeacherProfile.objects.filter(employee_id=data['employee_id']).exclude(id=teacher_profile.id).exists():
                        return Response({'error': 'Employee ID already exists'}, status=status.HTTP_400_BAD_REQUEST)
                    teacher_profile.employee_id = data['employee_id']
                if 'qualification' in data:
                    teacher_profile.qualification = data['qualification']
                if 'experience_years' in data:
                    teacher_profile.experience_years = data['experience_years']
                teacher_profile.save()
        
        return Response({
            'message': 'User updated successfully',
            'user_id': user_profile.id
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

def generate_unique_user_data(existing_usernames, existing_emails, existing_phones, existing_ids, role, department, batch_year=None, semester=None, subjects_taught=None):
    """
    Generate unique user data including username, email, phone, and ID
    """
    # Indian names for more realistic data
    first_names = [
        'Aarav', 'Arjun', 'Advait', 'Aisha', 'Ananya', 'Arnav', 'Avni', 'Dhruv', 'Ishaan', 'Kavya',
        'Krishna', 'Lakshmi', 'Mira', 'Neha', 'Priya', 'Rahul', 'Riya', 'Saanvi', 'Shivam', 'Tanvi',
        'Vivaan', 'Zara', 'Aditya', 'Anjali', 'Dev', 'Diya', 'Esha', 'Gaurav', 'Ira', 'Jai',
        'Kashvi', 'Lakshay', 'Maya', 'Nisha', 'Om', 'Pari', 'Rohan', 'Sara', 'Tara', 'Ved',
        'Yash', 'Zoya', 'Aaradhya', 'Abhay', 'Anika', 'Arun', 'Bhavya', 'Chirag', 'Disha', 'Eva'
    ]
    
    last_names = [
        'Sharma', 'Verma', 'Patel', 'Kumar', 'Singh', 'Gupta', 'Malhotra', 'Kapoor', 'Joshi', 'Chopra',
        'Reddy', 'Kaur', 'Tiwari', 'Yadav', 'Mishra', 'Pandey', 'Shah', 'Mehta', 'Chauhan', 'Gill',
        'Khan', 'Ahmed', 'Hussain', 'Ali', 'Rahman', 'Khan', 'Malik', 'Hassan', 'Akhtar', 'Farooq',
        'Nair', 'Menon', 'Iyer', 'Pillai', 'Krishnan', 'Rao', 'Naidu', 'Reddy', 'Gowda', 'Shetty'
    ]
    
    # Generate unique username
    username = generate_unique_username(existing_usernames, role)
    
    # Generate unique email
    email = generate_unique_email(existing_emails, username)
    
    # Generate unique phone number
    phone = generate_unique_phone(existing_phones)
    
    # Generate unique ID
    if role == 'student':
        user_id = generate_unique_student_id(existing_ids, batch_year)
    else:
        user_id = generate_unique_employee_id(existing_ids)
    
    # Select random names
    first_name = random.choice(first_names)
    last_name = random.choice(last_names)
    
    # Generate password based on role
    if role == 'student':
        password = 'student123'
    elif role == 'teacher':
        password = 'teacher123'
    else:
        password = f"{first_name.lower()}{random.randint(100, 999)}"
    
    # Additional data for teachers
    qualification = random.choice(['B.Tech', 'M.Tech', 'Ph.D', 'M.Sc', 'B.Sc']) if role == 'teacher' else None
    experience_years = random.randint(1, 15) if role == 'teacher' else None
    
    return {
        'username': username,
        'email': email,
        'phone': phone,
        'first_name': first_name,
        'last_name': last_name,
        'password': password,
        'student_id': user_id if role == 'student' else None,
        'employee_id': user_id if role == 'teacher' else None,
        'qualification': qualification,
        'experience_years': experience_years,
        'subjects_taught': subjects_taught if role == 'teacher' else None
    }

def generate_unique_username(existing_usernames, role):
    """Generate unique username"""
    base_names = {
        'student': ['student', 'stu', 's'],
        'teacher': ['teacher', 'teach', 't', 'prof', 'professor']
    }
    
    base_list = base_names.get(role, ['user'])
    
    for attempt in range(100):  # Try 100 times
        base = random.choice(base_list)
        number = random.randint(1000, 9999)
        username = f"{base}{number}"
        
        if username not in existing_usernames:
            return username
    
    # If all attempts fail, use timestamp
    timestamp = int(datetime.now().timestamp())
    return f"{role}{timestamp}"

def generate_unique_email(existing_emails, username):
    """Generate unique email"""
    domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'campuscloud.edu']
    
    for attempt in range(100):
        domain = random.choice(domains)
        email = f"{username}@{domain}"
        
        if email not in existing_emails:
            return email
    
    # If all attempts fail, use timestamp
    timestamp = int(datetime.now().timestamp())
    return f"{username}{timestamp}@campuscloud.edu"

def generate_unique_phone(existing_phones):
    """Generate unique Indian phone number"""
    prefixes = ['6', '7', '8', '9']  # Valid Indian mobile prefixes
    
    for attempt in range(100):
        prefix = random.choice(prefixes)
        number = ''.join([str(random.randint(0, 9)) for _ in range(9)])
        phone = f"+91{prefix}{number}"
        
        if phone not in existing_phones:
            return phone
    
    # If all attempts fail, use timestamp
    timestamp = int(datetime.now().timestamp())
    return f"+91{timestamp % 10000000000}"

def generate_unique_student_id(existing_ids, batch_year):
    """Generate unique student ID"""
    for attempt in range(100):
        random_num = random.randint(1000, 9999)
        student_id = f"STU{batch_year}{random_num}"
        
        if student_id not in existing_ids:
            return student_id
    
    # If all attempts fail, use timestamp
    timestamp = int(datetime.now().timestamp())
    return f"STU{batch_year}{timestamp % 10000}"

def generate_unique_employee_id(existing_ids):
    """Generate unique employee ID"""
    for attempt in range(100):
        random_num = random.randint(1000, 9999)
        employee_id = f"EMP{datetime.now().year}{random_num}"
        
        if employee_id not in existing_ids:
            return employee_id
    
    # If all attempts fail, use timestamp
    timestamp = int(datetime.now().timestamp())
    return f"EMP{datetime.now().year}{timestamp % 10000}"
