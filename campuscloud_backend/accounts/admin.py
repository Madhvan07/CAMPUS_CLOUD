from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from .models import UserProfile, Department, StudentProfile, TeacherProfile

class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name_plural = 'Profile'

class CustomUserAdmin(UserAdmin):
    inlines = (UserProfileInline,)
    list_display = ('username', 'email', 'first_name', 'last_name', 'get_role', 'is_staff')
    list_filter = ('profile__role', 'is_staff', 'is_active')
    search_fields = ('username', 'email', 'first_name', 'last_name')
    
    def get_role(self, obj):
        try:
            return obj.profile.role
        except:
            return 'No Role'
    get_role.short_description = 'Role'

class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'hod', 'student_count', 'teacher_count')
    list_filter = ('created_at',)
    search_fields = ('name', 'code')
    
    def student_count(self, obj):
        return obj.students.count()
    student_count.short_description = 'Students'
    
    def teacher_count(self, obj):
        return obj.teachers.count()
    teacher_count.short_description = 'Teachers'

class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ('student_id', 'user_full_name', 'department', 'semester', 'batch_year', 'enrollment_date')
    list_filter = ('department', 'semester', 'batch_year', 'enrollment_date')
    search_fields = ('student_id', 'user_profile__user__username', 'user_profile__user__first_name', 'user_profile__user__last_name')
    
    def user_full_name(self, obj):
        return obj.user_profile.user.get_full_name()
    user_full_name.short_description = 'Student Name'

class TeacherProfileAdmin(admin.ModelAdmin):
    list_display = ('employee_id', 'user_full_name', 'department', 'qualification', 'experience_years', 'joining_date')
    list_filter = ('department', 'qualification', 'joining_date')
    search_fields = ('employee_id', 'user_profile__user__username', 'user_profile__user__first_name', 'user_profile__user__last_name')
    
    def user_full_name(self, obj):
        return obj.user_profile.user.get_full_name()
    user_full_name.short_description = 'Teacher Name'

# Re-register UserAdmin
admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)

admin.site.register(Department, DepartmentAdmin)
admin.site.register(StudentProfile, StudentProfileAdmin)
admin.site.register(TeacherProfile, TeacherProfileAdmin)
