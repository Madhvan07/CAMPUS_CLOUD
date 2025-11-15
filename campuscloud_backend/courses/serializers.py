from rest_framework import serializers
from .models import Course, Subject, Assignment, AssignmentSubmission, StudentEnrollment, StudentTeacherAssignment
from accounts.serializers import UserProfileSerializer

class SubjectSerializer(serializers.ModelSerializer):
    course_name = serializers.CharField(source='course.name', read_only=True)
    course_code = serializers.CharField(source='course.code', read_only=True)
    teacher_name = serializers.CharField(source='teacher.user.get_full_name', read_only=True)
    teacher_username = serializers.CharField(source='teacher.user.username', read_only=True)
    enrolled_students_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Subject
        fields = '__all__'
    
    def get_enrolled_students_count(self, obj):
        # Count students enrolled in the course that this subject belongs to
        return obj.course.enrollments.filter(is_active=True).count()

class CourseSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    enrolled_students_count = serializers.SerializerMethodField()
    subjects = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = '__all__'
    
    def get_enrolled_students_count(self, obj):
        return obj.enrollments.filter(is_active=True).count()
    
    def get_subjects(self, obj):
        subjects = Subject.objects.filter(course=obj)
        return SubjectSerializer(subjects, many=True).data

class AssignmentSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    course_name = serializers.CharField(source='subject.course.name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.user.get_full_name', read_only=True)
    submission = serializers.SerializerMethodField()
    submissions_count = serializers.SerializerMethodField()
    pending_submissions = serializers.SerializerMethodField()
    attachment_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Assignment
        fields = [
            'id', 'title', 'description', 'subject', 'due_date', 'total_marks', 
            'subject_name', 'course_name', 'created_by_name', 'created_at', 'updated_at', 
            'submission', 'submissions_count', 'pending_submissions', 'attachment', 
            'attachment_url', 'status', 'priority'
        ]
        read_only_fields = ('id', 'created_by_name', 'subject_name', 'course_name', 'created_at', 'updated_at', 'submission', 'submissions_count', 'pending_submissions', 'attachment_url')
    
    def get_submission(self, obj):
        # This will be set by the view if it exists
        submission = getattr(obj, 'submission', None)
        if submission:
            return {
                'id': submission.id,
                'submitted_at': submission.submitted_at,
                'marks_obtained': submission.marks_obtained,
                'feedback': submission.feedback,
                'is_late': submission.is_late,
                'submission_text': submission.submission_text,
                'attachment': submission.attachment.url if submission.attachment else None,
                'submission_status': submission.submission_status
            }
        return None
    
    def get_submissions_count(self, obj):
        # This will be set by the view for teachers
        return getattr(obj, 'submissions_count', 0)
    
    def get_pending_submissions(self, obj):
        # This will be set by the view for teachers
        return getattr(obj, 'pending_submissions', 0)
    
    def get_attachment_url(self, obj):
        if obj.attachment:
            return obj.attachment.url
        return None

class AssignmentSubmissionSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    assignment_title = serializers.CharField(source='assignment.title', read_only=True)
    attachment_url = serializers.SerializerMethodField()
    
    class Meta:
        model = AssignmentSubmission
        fields = [
            'id', 'assignment', 'student', 'submission_text', 'submitted_at', 
            'marks_obtained', 'feedback', 'is_late', 'student_name', 'assignment_title',
            'attachment', 'attachment_url', 'submission_status'
        ]
        read_only_fields = ['student', 'submitted_at', 'is_late', 'student_name', 'assignment_title', 'attachment_url']
        
    def create(self, validated_data):
        # Automatically set is_late based on due date
        assignment = validated_data['assignment']
        from django.utils import timezone
        if timezone.now() > assignment.due_date:
            validated_data['is_late'] = True
        return super().create(validated_data)
    
    def get_attachment_url(self, obj):
        if obj.attachment:
            return obj.attachment.url
        return None

class StudentEnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    course_name = serializers.CharField(source='course.name', read_only=True)
    course_code = serializers.CharField(source='course.code', read_only=True)
    department_name = serializers.CharField(source='course.department.name', read_only=True)
    course_data = serializers.SerializerMethodField()
    
    class Meta:
        model = StudentEnrollment
        fields = '__all__'
    
    def get_course_data(self, obj):
        return CourseSerializer(obj.course).data

class EnrollmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentEnrollment
        fields = ['course', 'current_semester']
    
    def validate(self, data):
        student = self.context['request'].user.profile
        course = data['course']
        
        # Check if student is already enrolled in this course
        if StudentEnrollment.objects.filter(student=student, course=course, is_active=True).exists():
            raise serializers.ValidationError("Student is already enrolled in this course")
        
        # Check if student's department matches course department
        if student.student_profile.department != course.department:
            raise serializers.ValidationError("Student can only enroll in courses from their department")
        
        return data
    
    def create(self, validated_data):
        student = self.context['request'].user.profile
        course = validated_data['course']
        
        # Check if there's an existing inactive enrollment and reactivate it
        try:
            existing_enrollment = StudentEnrollment.objects.get(student=student, course=course)
            if not existing_enrollment.is_active:
                existing_enrollment.is_active = True
                existing_enrollment.current_semester = validated_data.get('current_semester', 1)
                existing_enrollment.save()
                return existing_enrollment
        except StudentEnrollment.DoesNotExist:
            pass
        
        # Create new enrollment
        validated_data['student'] = student
        return super().create(validated_data)

class StudentTeacherAssignmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    teacher_name = serializers.CharField(source='teacher.user.get_full_name', read_only=True)
    assigned_by_name = serializers.CharField(source='assigned_by.user.get_full_name', read_only=True)
    
    class Meta:
        model = StudentTeacherAssignment
        fields = [
            'id', 'student', 'teacher', 'assigned_by', 'assignment_date', 
            'is_active', 'notes', 'student_name', 'teacher_name', 'assigned_by_name'
        ]
        read_only_fields = ['assigned_by', 'assignment_date', 'student_name', 'teacher_name', 'assigned_by_name']
    
    def validate(self, data):
        # Check if assignment already exists
        if StudentTeacherAssignment.objects.filter(
            student=data['student'], 
            teacher=data['teacher']
        ).exists():
            raise serializers.ValidationError("This student is already assigned to this teacher")
        
        # Check if student and teacher are from same department
        if data['student'].student_profile.department != data['teacher'].teacher_profile.department:
            raise serializers.ValidationError("Student and teacher must be from the same department")
        
        return data
    
    def create(self, validated_data):
        validated_data['assigned_by'] = self.context['request'].user.profile
        return super().create(validated_data)
