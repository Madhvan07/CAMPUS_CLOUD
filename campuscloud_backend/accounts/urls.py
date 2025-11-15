from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView, DashboardView, UserProfileView,
    DepartmentListView, StudentListView, TeacherListView, UserRegistrationView,
    AdminUserListView, AdminUserDetailView, AdminStudentListView, AdminStudentDetailView,
    AdminTeacherListView, AdminTeacherDetailView, AdminDepartmentListView, 
    AdminDepartmentDetailView, AdminSystemStatsView, generate_batch_users, update_user
)

urlpatterns = [
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('register/', UserRegistrationView.as_view(), name='user_registration'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('profile/', UserProfileView.as_view(), name='user_profile'),
    path('departments/', DepartmentListView.as_view(), name='departments'),
    path('students/', StudentListView.as_view(), name='students'),
    path('teachers/', TeacherListView.as_view(), name='teachers'),
    
    # Admin URLs
    path('admin/users/', AdminUserListView.as_view(), name='admin_users'),
    path('admin/users/<int:pk>/', AdminUserDetailView.as_view(), name='admin_user_detail'),
    path('admin/students/', AdminStudentListView.as_view(), name='admin_students'),
    path('admin/students/<int:pk>/', AdminStudentDetailView.as_view(), name='admin_student_detail'),
    path('admin/teachers/', AdminTeacherListView.as_view(), name='admin_teachers'),
    path('admin/teachers/<int:pk>/', AdminTeacherDetailView.as_view(), name='admin_teacher_detail'),
    path('admin/departments/', AdminDepartmentListView.as_view(), name='admin_departments'),
    path('admin/departments/<int:pk>/', AdminDepartmentDetailView.as_view(), name='admin_department_detail'),
    path('admin/stats/', AdminSystemStatsView.as_view(), name='admin_stats'),
    path('admin/generate-batch-users/', generate_batch_users, name='generate_batch_users'),
    path('admin/users/<int:user_id>/update/', update_user, name='update_user'),
]