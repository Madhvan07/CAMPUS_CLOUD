from django.contrib import admin
from .models import LeaveRequest, LeaveBalance

class LeaveRequestAdmin(admin.ModelAdmin):
    list_display = ('applicant', 'leave_type', 'start_date', 'end_date', 'status', 'approver', 'total_days')
    list_filter = ('leave_type', 'status', 'start_date', 'end_date')
    search_fields = ('applicant__user_profile__user__username', 'reason')
    date_hierarchy = 'created_at'
    list_select_related = ('applicant', 'approver')
    
    def total_days(self, obj):
        return obj.total_days
    total_days.short_description = 'Days'

class LeaveBalanceAdmin(admin.ModelAdmin):
    list_display = ('user', 'sick_leave_balance', 'casual_leave_balance', 'annual_leave_balance', 'emergency_leave_balance')
    list_filter = ('created_at',)
    search_fields = ('user__user_profile__user__username',)
    list_select_related = ('user',)

admin.site.register(LeaveRequest, LeaveRequestAdmin)
admin.site.register(LeaveBalance, LeaveBalanceAdmin)
