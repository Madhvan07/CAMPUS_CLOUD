from django.db import models
from accounts.models import UserProfile, Department

class Notification(models.Model):
    NOTIFICATION_TYPE_CHOICES = [
        ('announcement', 'Announcement'),
        ('assignment', 'Assignment'),
        ('leave', 'Leave Request'),
        ('message', 'Message'),
        ('grade', 'Grade'),
        ('other', 'Other'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]
    
    title = models.CharField(max_length=200)
    content = models.TextField()
    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPE_CHOICES, default='announcement')
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    created_by = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='created_notifications')
    target_audience_role = models.CharField(max_length=10, choices=UserProfile.ROLE_CHOICES, blank=True, null=True)
    target_department = models.ForeignKey(Department, on_delete=models.CASCADE, blank=True, null=True, related_name='notifications')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.title} - {self.notification_type}"
    
    class Meta:
        verbose_name = "Notification"
        verbose_name_plural = "Notifications"
        ordering = ['-created_at']

class UserNotification(models.Model):
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='user_notifications')
    notification = models.ForeignKey(Notification, on_delete=models.CASCADE, related_name='user_notifications')
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.user.get_full_name()} - {self.notification.title}"
    
    class Meta:
        verbose_name = "User Notification"
        verbose_name_plural = "User Notifications"
        unique_together = ['user', 'notification']
        ordering = ['-created_at']
    
    def mark_as_read(self):
        from django.utils import timezone
        if not self.is_read:
            self.is_read = True
            self.read_at = timezone.now()
            self.save()

class NotificationTemplate(models.Model):
    name = models.CharField(max_length=100)
    title_template = models.CharField(max_length=200)
    content_template = models.TextField()
    notification_type = models.CharField(max_length=20, choices=Notification.NOTIFICATION_TYPE_CHOICES)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.name} - {self.notification_type}"
    
    class Meta:
        verbose_name = "Notification Template"
        verbose_name_plural = "Notification Templates"
