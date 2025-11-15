import os
from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from accounts.models import Department, UserProfile

class Course(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='courses')
    description = models.TextField(blank=True, null=True)
    duration_years = models.IntegerField(default=4)
    total_semesters = models.IntegerField(default=8)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.code} - {self.name}"
    
    class Meta:
        verbose_name = "Course"
        verbose_name_plural = "Courses"

class StudentEnrollment(models.Model):
    student = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='enrollments')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='enrollments')
    enrollment_date = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    current_semester = models.IntegerField(default=1, validators=[MinValueValidator(1), MaxValueValidator(8)])
    graduation_date = models.DateField(null=True, blank=True)
    
    class Meta:
        unique_together = ['student', 'course']
        verbose_name = "Student Enrollment"
        verbose_name_plural = "Student Enrollments"
    
    def __str__(self):
        return f"{self.student.user.get_full_name()} - {self.course.name}"
    
    def save(self, *args, **kwargs):
        if not self.graduation_date and self.enrollment_date and self.course:
            try:
                # Calculate graduation date based on course duration
                from datetime import date
                from dateutil.relativedelta import relativedelta
                self.graduation_date = self.enrollment_date + relativedelta(years=self.course.duration_years)
            except ImportError:
                # Fallback if dateutil is not available
                from datetime import date
                self.graduation_date = date(
                    self.enrollment_date.year + self.course.duration_years,
                    self.enrollment_date.month,
                    self.enrollment_date.day
                )
        super().save(*args, **kwargs)

class Subject(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='subjects')
    teacher = models.ForeignKey(UserProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='teaching_subjects')
    semester = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(8)])
    credits = models.IntegerField(default=3)
    description = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.code} - {self.name}"
    
    class Meta:
        verbose_name = "Subject"
        verbose_name_plural = "Subjects"

class Assignment(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='assignments')
    title = models.CharField(max_length=200)
    description = models.TextField()
    due_date = models.DateTimeField()
    total_marks = models.IntegerField(default=100)
    created_by = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='created_assignments')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # New fields for Phase 1 enhancements
    attachment = models.FileField(upload_to='assignments/', blank=True, null=True, help_text="Assignment file attachment")
    status = models.CharField(max_length=20, choices=[
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('archived', 'Archived')
    ], default='published')
    priority = models.CharField(max_length=20, choices=[
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High')
    ], default='medium')
    
    def __str__(self):
        return f"{self.subject.name} - {self.title}"
    
    class Meta:
        verbose_name = "Assignment"
        verbose_name_plural = "Assignments"
        ordering = ['-created_at']

class AssignmentSubmission(models.Model):
    assignment = models.ForeignKey(Assignment, on_delete=models.CASCADE, related_name='submissions')
    student = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='assignment_submissions')
    submission_text = models.TextField(help_text="Text content of the submission")
    submitted_at = models.DateTimeField(auto_now_add=True)
    marks_obtained = models.IntegerField(blank=True, null=True)
    feedback = models.TextField(blank=True, null=True)
    is_late = models.BooleanField(default=False)
    
    # New fields for Phase 1 enhancements
    attachment = models.FileField(upload_to='submissions/', blank=True, null=True, help_text="Submission file attachment")
    submission_status = models.CharField(max_length=20, choices=[
        ('draft', 'Draft'),
        ('submitted', 'Submitted'),
        ('graded', 'Graded')
    ], default='submitted')
    
    def __str__(self):
        return f"{self.student.user.get_full_name()} - {self.assignment.title}"
    
    class Meta:
        verbose_name = "Assignment Submission"
        verbose_name_plural = "Assignment Submissions"
        unique_together = ['assignment', 'student']
        ordering = ['-submitted_at']

class StudentTeacherAssignment(models.Model):
    """
    Manual assignment of students to teachers by admin
    """
    student = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='assigned_teachers')
    teacher = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='assigned_students')
    assigned_by = models.ForeignKey(UserProfile, on_delete=models.SET_NULL, null=True, related_name='assignments_made')
    assignment_date = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True, null=True)
    
    class Meta:
        unique_together = ['student', 'teacher']
        verbose_name = "Student Teacher Assignment"
        verbose_name_plural = "Student Teacher Assignments"
    
    def __str__(self):
        return f"{self.student.user.get_full_name()} - {self.teacher.user.get_full_name()}"
