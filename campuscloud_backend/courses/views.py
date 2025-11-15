from django.shortcuts import render
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.utils import timezone
from .models import Course, Subject, Assignment, AssignmentSubmission, StudentEnrollment, StudentTeacherAssignment
from .serializers import (
    CourseSerializer, SubjectSerializer, AssignmentSerializer, 
    AssignmentSubmissionSerializer, StudentEnrollmentSerializer, EnrollmentCreateSerializer,
    StudentTeacherAssignmentSerializer
)
from accounts.models import UserProfile

class CourseListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CourseSerializer
    queryset = Course.objects.all()

class CourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CourseSerializer
    queryset = Course.objects.all()

class StudentCoursesView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        try:
            profile = request.user.profile
            if profile.role != 'student':
                return Response({'error': 'Only students can access this endpoint'}, status=400)
            
            # Get courses where student is enrolled
            enrollments = StudentEnrollment.objects.filter(
                student=profile,
                is_active=True
            ).select_related('course', 'course__department')
            
            serializer = StudentEnrollmentSerializer(enrollments, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

class AvailableCoursesView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        try:
            profile = request.user.profile
            if profile.role != 'student':
                return Response({'error': 'Only students can access this endpoint'}, status=400)
            
            # Get courses from student's department that they're not enrolled in
            student_profile = profile.student_profile
            enrolled_courses = StudentEnrollment.objects.filter(
                student=profile,
                is_active=True
            ).values_list('course_id', flat=True)
            
            available_courses = Course.objects.filter(
                department=student_profile.department,
                is_active=True
            ).exclude(id__in=enrolled_courses)
            
            serializer = CourseSerializer(available_courses, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

class EnrollCourseView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            profile = request.user.profile
            if profile.role != 'student':
                return Response({'error': 'Only students can access this endpoint'}, status=400)
            
            serializer = EnrollmentCreateSerializer(data=request.data, context={'request': request})
            if serializer.is_valid():
                enrollment = serializer.save()
                return Response({
                    'message': 'Successfully enrolled in course',
                    'enrollment': StudentEnrollmentSerializer(enrollment).data
                }, status=201)
            else:
                return Response(serializer.errors, status=400)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

class UnenrollCourseView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, enrollment_id):
        try:
            profile = request.user.profile
            if profile.role != 'student':
                return Response({'error': 'Only students can access this endpoint'}, status=400)
            
            try:
                enrollment = StudentEnrollment.objects.get(
                    id=enrollment_id,
                    student=profile,
                    is_active=True
                )
                enrollment.is_active = False
                enrollment.save()
                return Response({'message': 'Successfully unenrolled from course'})
            except StudentEnrollment.DoesNotExist:
                return Response({'error': 'Enrollment not found'}, status=404)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

class SubjectListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SubjectSerializer
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        if profile.role == 'admin':
            return Subject.objects.all()
        elif profile.role == 'teacher':
            return Subject.objects.filter(teacher=profile)
        elif profile.role == 'student':
            # Students see subjects from their courses
            return Subject.objects.filter(
                course__enrollments__student=profile,
                course__enrollments__is_active=True
            )
        
        return Subject.objects.none()

class SubjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SubjectSerializer
    queryset = Subject.objects.all()

class AssignmentListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AssignmentSerializer
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        # Base queryset based on role
        if profile.role == 'admin':
            queryset = Assignment.objects.all()
        elif profile.role == 'teacher':
            queryset = Assignment.objects.filter(created_by=profile)
        elif profile.role == 'student':
            # Students see assignments from their enrolled courses
            queryset = Assignment.objects.filter(
                subject__course__enrollments__student=profile,
                subject__course__enrollments__is_active=True
            )
        else:
            return Assignment.objects.none()
        
        # Apply filters
        queryset = self.apply_filters(queryset)
        
        # Apply search
        search_query = self.request.query_params.get('search', None)
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) |
                Q(description__icontains=search_query) |
                Q(subject__name__icontains=search_query) |
                Q(subject__course__name__icontains=search_query)
            )
        
        # Apply sorting
        sort_by = self.request.query_params.get('sort_by', '-created_at')
        if sort_by in ['title', '-title', 'due_date', '-due_date', 'created_at', '-created_at', 'priority', '-priority']:
            queryset = queryset.order_by(sort_by)
        
        return queryset.select_related('subject', 'subject__course', 'created_by')
    
    def apply_filters(self, queryset):
        # Status filter
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Priority filter
        priority_filter = self.request.query_params.get('priority', None)
        if priority_filter:
            queryset = queryset.filter(priority=priority_filter)
        
        # Subject filter
        subject_filter = self.request.query_params.get('subject', None)
        if subject_filter:
            queryset = queryset.filter(subject_id=subject_filter)
        
        # Course filter
        course_filter = self.request.query_params.get('course', None)
        if course_filter:
            queryset = queryset.filter(subject__course_id=course_filter)
        
        # Due date filters
        due_before = self.request.query_params.get('due_before', None)
        if due_before:
            queryset = queryset.filter(due_date__lte=due_before)
        
        due_after = self.request.query_params.get('due_after', None)
        if due_after:
            queryset = queryset.filter(due_date__gte=due_after)
        
        # Has attachment filter
        has_attachment = self.request.query_params.get('has_attachment', None)
        if has_attachment == 'true':
            queryset = queryset.exclude(attachment='')
        elif has_attachment == 'false':
            queryset = queryset.filter(attachment='')
        
        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        
        # Add submission counts for teachers
        if request.user.profile.role == 'teacher':
            for assignment in queryset:
                submissions = AssignmentSubmission.objects.filter(assignment=assignment)
                assignment.submissions_count = submissions.count()
                assignment.pending_submissions = submissions.filter(marks_obtained__isnull=True).count()
        
        # Add submission info for students
        if request.user.profile.role == 'student':
            for assignment in queryset:
                try:
                    assignment.submission = AssignmentSubmission.objects.get(
                        assignment=assignment,
                        student=request.user.profile
                    )
                except AssignmentSubmission.DoesNotExist:
                    assignment.submission = None
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user.profile)

class StudentAssignmentsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        try:
            profile = request.user.profile
            if profile.role != 'student':
                return Response({'error': 'Only students can access this endpoint'}, status=400)
            
            # Get assignments for student's enrolled courses
            assignments = Assignment.objects.filter(
                subject__course__enrollments__student=profile,
                subject__course__enrollments__is_active=True
            ).select_related('subject', 'subject__course', 'created_by')
            
            # Add submission info for each assignment
            for assignment in assignments:
                try:
                    assignment.submission = AssignmentSubmission.objects.get(
                        assignment=assignment,
                        student=profile
                    )
                except AssignmentSubmission.DoesNotExist:
                    assignment.submission = None
            
            serializer = AssignmentSerializer(assignments, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

class AssignmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AssignmentSerializer
    queryset = Assignment.objects.all()

class AssignmentSubmissionListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AssignmentSubmissionSerializer
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        # Start with base queryset based on role
        if profile.role == 'admin':
            queryset = AssignmentSubmission.objects.all()
        elif profile.role == 'teacher':
            queryset = AssignmentSubmission.objects.filter(
                assignment__created_by=profile
            )
        elif profile.role == 'student':
            queryset = AssignmentSubmission.objects.filter(student=profile)
        else:
            return AssignmentSubmission.objects.none()
        
        # Apply assignment filter if provided
        assignment_id = self.request.query_params.get('assignment', None)
        if assignment_id:
            queryset = queryset.filter(assignment_id=assignment_id)
        
        return queryset
    
    def perform_create(self, serializer):
        serializer.save(student=self.request.user.profile)

class AssignmentSubmissionDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AssignmentSubmissionSerializer
    queryset = AssignmentSubmission.objects.all()
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        if profile.role == 'admin':
            return AssignmentSubmission.objects.all()
        elif profile.role == 'teacher':
            # Teachers can only update submissions for their assignments
            return AssignmentSubmission.objects.filter(
                assignment__created_by=profile
            )
        elif profile.role == 'student':
            # Students can only view/update their own submissions
            return AssignmentSubmission.objects.filter(student=profile)
        
        return AssignmentSubmission.objects.none()

class StudentTeacherAssignmentListView(generics.ListCreateAPIView):
    """
    List all student-teacher assignments or create new ones
    Only admins can create assignments
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = StudentTeacherAssignmentSerializer
    
    def get_queryset(self):
        user = self.request.user.profile
        
        if user.role == 'admin':
            # Admin can see all assignments
            return StudentTeacherAssignment.objects.all().select_related(
                'student__user', 'teacher__user', 'assigned_by__user'
            )
        elif user.role == 'teacher':
            # Teacher can see assignments where they are the teacher
            return StudentTeacherAssignment.objects.filter(
                teacher=user, is_active=True
            ).select_related('student__user', 'teacher__user', 'assigned_by__user')
        elif user.role == 'student':
            # Student can see assignments where they are the student
            return StudentTeacherAssignment.objects.filter(
                student=user, is_active=True
            ).select_related('student__user', 'teacher__user', 'assigned_by__user')
        else:
            return StudentTeacherAssignment.objects.none()
    
    def perform_create(self, serializer):
        # Only admins can create assignments
        if self.request.user.profile.role != 'admin':
            raise PermissionError("Only administrators can create student-teacher assignments")
        serializer.save()

class StudentTeacherAssignmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a student-teacher assignment
    Only admins can update/delete assignments
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = StudentTeacherAssignmentSerializer
    queryset = StudentTeacherAssignment.objects.all().select_related(
        'student__user', 'teacher__user', 'assigned_by__user'
    )
    
    def perform_update(self, serializer):
        # Only admins can update assignments
        if self.request.user.profile.role != 'admin':
            raise PermissionError("Only administrators can update student-teacher assignments")
        serializer.save()
    
    def perform_destroy(self, instance):
        # Only admins can delete assignments
        if self.request.user.profile.role != 'admin':
            raise PermissionError("Only administrators can delete student-teacher assignments")
        instance.delete()

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_teacher_students(request, teacher_id):
    """
    Get all students assigned to a specific teacher
    """
    try:
        teacher = UserProfile.objects.get(id=teacher_id, role='teacher')
        
        # Check permissions
        user = request.user.profile
        if user.role not in ['admin', 'teacher']:
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        
        if user.role == 'teacher' and user.id != teacher_id:
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        
        assignments = StudentTeacherAssignment.objects.filter(
            teacher=teacher, is_active=True
        ).select_related('student__user', 'student__student_profile__department')
        
        students = []
        for assignment in assignments:
            students.append({
                'id': assignment.student.id,
                'name': assignment.student.user.get_full_name(),
                'username': assignment.student.user.username,
                'email': assignment.student.user.email,
                'student_id': assignment.student.student_profile.student_id,
                'department': assignment.student.student_profile.department.name,
                'semester': assignment.student.student_profile.semester,
                'assignment_date': assignment.assignment_date,
                'notes': assignment.notes
            })
        
        return Response({
            'teacher': {
                'id': teacher.id,
                'name': teacher.user.get_full_name(),
                'department': teacher.teacher_profile.department.name
            },
            'students': students,
            'total_students': len(students)
        })
        
    except UserProfile.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_student_teachers(request, student_id):
    """
    Get all teachers assigned to a specific student
    """
    try:
        student = UserProfile.objects.get(id=student_id, role='student')
        
        # Check permissions
        user = request.user.profile
        if user.role not in ['admin', 'teacher', 'student']:
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        
        if user.role == 'student' and user.id != student_id:
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        
        assignments = StudentTeacherAssignment.objects.filter(
            student=student, is_active=True
        ).select_related('teacher__user', 'teacher__teacher_profile__department')
        
        teachers = []
        for assignment in assignments:
            teachers.append({
                'id': assignment.teacher.id,
                'name': assignment.teacher.user.get_full_name(),
                'username': assignment.teacher.user.username,
                'email': assignment.teacher.user.email,
                'employee_id': assignment.teacher.teacher_profile.employee_id,
                'department': assignment.teacher.teacher_profile.department.name,
                'qualification': assignment.teacher.teacher_profile.qualification,
                'assignment_date': assignment.assignment_date,
                'notes': assignment.notes
            })
        
        return Response({
            'student': {
                'id': student.id,
                'name': student.user.get_full_name(),
                'department': student.student_profile.department.name
            },
            'teachers': teachers,
            'total_teachers': len(teachers)
        })
        
    except UserProfile.DoesNotExist:
        return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def bulk_assign_students(request):
    """
    Bulk assign multiple students to a teacher
    Only admins can perform bulk assignments
    """
    if request.user.profile.role != 'admin':
        return Response({'error': 'Only administrators can perform bulk assignments'}, status=status.HTTP_403_FORBIDDEN)
    
    teacher_id = request.data.get('teacher_id')
    student_ids = request.data.get('student_ids', [])
    notes = request.data.get('notes', '')
    
    if not teacher_id or not student_ids:
        return Response({'error': 'Teacher ID and student IDs are required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = UserProfile.objects.get(id=teacher_id, role='teacher')
    except UserProfile.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Get students
    students = UserProfile.objects.filter(id__in=student_ids, role='student')
    if len(students) != len(student_ids):
        return Response({'error': 'Some students not found'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Check if all students are from same department as teacher
    teacher_dept = teacher.teacher_profile.department
    for student in students:
        if student.student_profile.department != teacher_dept:
            return Response({
                'error': f'Student {student.user.get_full_name()} is not from the same department as teacher'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    # Create assignments
    created_assignments = []
    failed_assignments = []
    
    for student in students:
        try:
            assignment, created = StudentTeacherAssignment.objects.get_or_create(
                student=student,
                teacher=teacher,
                defaults={
                    'assigned_by': request.user.profile,
                    'notes': notes
                }
            )
            if created:
                created_assignments.append({
                    'student_name': student.user.get_full_name(),
                    'student_id': student.student_profile.student_id
                })
            else:
                failed_assignments.append({
                    'student_name': student.user.get_full_name(),
                    'reason': 'Already assigned to this teacher'
                })
        except Exception as e:
            failed_assignments.append({
                'student_name': student.user.get_full_name(),
                'reason': str(e)
            })
    
    return Response({
        'message': f'Successfully assigned {len(created_assignments)} students to {teacher.user.get_full_name()}',
        'created_assignments': created_assignments,
        'failed_assignments': failed_assignments
    }, status=status.HTTP_201_CREATED)
