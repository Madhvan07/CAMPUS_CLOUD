from django.contrib import admin
from .models import Course, Subject, Assignment, AssignmentSubmission, StudentEnrollment, StudentTeacherAssignment

class CourseAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'department', 'duration_years', 'total_semesters', 'is_active', 'subject_count')
    list_filter = ('department', 'is_active', 'created_at')
    search_fields = ('name', 'code')
    
    def subject_count(self, obj):
        return obj.subjects.count()
    subject_count.short_description = 'Subjects'

class SubjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'course', 'teacher', 'semester', 'credits', 'is_active')
    list_filter = ('course', 'semester', 'is_active', 'created_at')
    search_fields = ('name', 'code')
    list_select_related = ('course', 'teacher')

class AssignmentAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'created_by', 'due_date', 'total_marks', 'submission_count')
    list_filter = ('subject', 'due_date', 'created_at')
    search_fields = ('title', 'subject__name')
    date_hierarchy = 'created_at'
    
    def submission_count(self, obj):
        return obj.submissions.count()
    submission_count.short_description = 'Submissions'

class AssignmentSubmissionAdmin(admin.ModelAdmin):
    list_display = ('assignment', 'student', 'submitted_at', 'marks_obtained', 'is_late')
    list_filter = ('submitted_at', 'is_late')
    search_fields = ('assignment__title', 'student__user_profile__user__username')
    date_hierarchy = 'submitted_at'

class StudentEnrollmentAdmin(admin.ModelAdmin):
    list_display = ('student', 'course', 'enrollment_date', 'is_active', 'current_semester', 'graduation_date')
    list_filter = ('course', 'is_active', 'enrollment_date', 'current_semester')
    search_fields = ('student__user_profile__user__username', 'student__user_profile__user__first_name', 'student__user_profile__user__last_name', 'course__name')
    date_hierarchy = 'enrollment_date'
    list_select_related = ('student', 'course')

class StudentTeacherAssignmentAdmin(admin.ModelAdmin):
    list_display = ('student', 'teacher', 'assigned_by', 'assignment_date', 'is_active')
    list_filter = ('is_active', 'assignment_date')
    search_fields = ('student__user_profile__user__username', 'teacher__user_profile__user__username', 'assigned_by__user_profile__user__username')
    date_hierarchy = 'assignment_date'
    list_select_related = ('student', 'teacher', 'assigned_by')

admin.site.register(Course, CourseAdmin)
admin.site.register(Subject, SubjectAdmin)
admin.site.register(Assignment, AssignmentAdmin)
admin.site.register(AssignmentSubmission, AssignmentSubmissionAdmin)
admin.site.register(StudentEnrollment, StudentEnrollmentAdmin)
admin.site.register(StudentTeacherAssignment, StudentTeacherAssignmentAdmin)
