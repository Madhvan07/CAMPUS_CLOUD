from django.db import models
from accounts.models import UserProfile

class LeaveRequest(models.Model):
    LEAVE_TYPE_CHOICES = [
        ('sick', 'Sick Leave'),
        ('casual', 'Casual Leave'),
        ('annual', 'Annual Leave'),
        ('emergency', 'Emergency Leave'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('cancelled', 'Cancelled'),
    ]
    
    applicant = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='leave_requests')
    leave_type = models.CharField(max_length=20, choices=LEAVE_TYPE_CHOICES, default='casual')
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    approver = models.ForeignKey(UserProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_leaves')
    approval_date = models.DateTimeField(null=True, blank=True)
    remarks = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.applicant.user.get_full_name()} - {self.leave_type} - {self.status}"
    
    class Meta:
        verbose_name = "Leave Request"
        verbose_name_plural = "Leave Requests"
        ordering = ['-created_at']
    
    @property
    def total_days(self):
        return (self.end_date - self.start_date).days + 1
    
    @property
    def is_approved(self):
        return self.status == 'approved'
    
    @property
    def is_pending(self):
        return self.status == 'pending'

class LeaveBalance(models.Model):
    user = models.OneToOneField(UserProfile, on_delete=models.CASCADE, related_name='leave_balance')
    sick_leave_balance = models.IntegerField(default=15)
    casual_leave_balance = models.IntegerField(default=12)
    annual_leave_balance = models.IntegerField(default=30)
    emergency_leave_balance = models.IntegerField(default=5)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.user.get_full_name()} - Leave Balance"
    
    class Meta:
        verbose_name = "Leave Balance"
        verbose_name_plural = "Leave Balances"
    
    def get_balance_for_type(self, leave_type):
        balance_map = {
            'sick': self.sick_leave_balance,
            'casual': self.casual_leave_balance,
            'annual': self.annual_leave_balance,
            'emergency': self.emergency_leave_balance,
        }
        return balance_map.get(leave_type, 0)
    
    def update_balance(self, leave_type, days_used):
        if leave_type == 'sick':
            self.sick_leave_balance = max(0, self.sick_leave_balance - days_used)
        elif leave_type == 'casual':
            self.casual_leave_balance = max(0, self.casual_leave_balance - days_used)
        elif leave_type == 'annual':
            self.annual_leave_balance = max(0, self.annual_leave_balance - days_used)
        elif leave_type == 'emergency':
            self.emergency_leave_balance = max(0, self.emergency_leave_balance - days_used)
        self.save()
