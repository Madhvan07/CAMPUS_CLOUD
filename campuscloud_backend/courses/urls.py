from django.urls import path
from . import views

urlpatterns = [
    # Course URLs
    path('', views.CourseListView.as_view(), name='course-list'),
    path('<int:pk>/', views.CourseDetailView.as_view(), name='course-detail'),
    
    # Subject URLs
    path('subjects/', views.SubjectListView.as_view(), name='subject-list'),
    
    # Assignment URLs
    path('assignments/', views.AssignmentListView.as_view(), name='assignment-list'),
    path('assignments/<int:pk>/', views.AssignmentDetailView.as_view(), name='assignment-detail'),
    path('student-assignments/', views.StudentAssignmentsView.as_view(), name='student-assignments'),
    path('assignments/<int:pk>/submit/', views.AssignmentSubmissionListView.as_view(), name='assignment-submit'),
    path('submissions/', views.AssignmentSubmissionListView.as_view(), name='submission-list'),
    path('submissions/<int:pk>/', views.AssignmentSubmissionDetailView.as_view(), name='submission-detail'),
    
    # Student-specific endpoints
    path('student-courses/', views.StudentCoursesView.as_view(), name='student-courses'),
    path('available-courses/', views.AvailableCoursesView.as_view(), name='available-courses'),
    path('enroll/', views.EnrollCourseView.as_view(), name='enroll-course'),
    path('unenroll/<int:enrollment_id>/', views.UnenrollCourseView.as_view(), name='unenroll-course'),
    
    # Student-Teacher Assignment URLs
    path('student-teacher-assignments/', views.StudentTeacherAssignmentListView.as_view(), name='student-teacher-assignment-list'),
    path('student-teacher-assignments/<int:pk>/', views.StudentTeacherAssignmentDetailView.as_view(), name='student-teacher-assignment-detail'),
    path('teacher/<int:teacher_id>/students/', views.get_teacher_students, name='teacher-students'),
    path('student/<int:student_id>/teachers/', views.get_student_teachers, name='student-teachers'),
    path('bulk-assign-students/', views.bulk_assign_students, name='bulk-assign-students'),
]
