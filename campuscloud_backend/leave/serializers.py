from rest_framework import serializers
from .models import LeaveRequest, LeaveBalance
from accounts.serializers import UserProfileSerializer

class LeaveRequestSerializer(serializers.ModelSerializer):
    applicant = UserProfileSerializer(read_only=True)
    approver = UserProfileSerializer(read_only=True)
    total_days = serializers.ReadOnlyField()
    
    class Meta:
        model = LeaveRequest
        fields = ['id', 'applicant', 'leave_type', 'start_date', 'end_date', 'reason', 'status', 'approver', 'approval_date', 'remarks', 'total_days', 'created_at']
        read_only_fields = ['status', 'approver', 'approval_date']

class LeaveRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaveRequest
        fields = ['leave_type', 'start_date', 'end_date', 'reason']

class LeaveRequestUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaveRequest
        fields = ['status', 'remarks']

class LeaveBalanceSerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)
    
    # Add custom fields that match frontend expectations
    sick = serializers.IntegerField(source='sick_leave_balance', read_only=True)
    casual = serializers.IntegerField(source='casual_leave_balance', read_only=True)
    annual = serializers.IntegerField(source='annual_leave_balance', read_only=True)
    emergency = serializers.IntegerField(source='emergency_leave_balance', read_only=True)
    
    class Meta:
        model = LeaveBalance
        fields = ['id', 'user', 'sick', 'casual', 'annual', 'emergency', 'sick_leave_balance', 'casual_leave_balance', 'annual_leave_balance', 'emergency_leave_balance', 'created_at']

class LeaveAnalyticsSerializer(serializers.Serializer):
    total_requests = serializers.IntegerField()
    pending_requests = serializers.IntegerField()
    approved_requests = serializers.IntegerField()
    rejected_requests = serializers.IntegerField()
    leave_type_distribution = serializers.DictField()
    monthly_trends = serializers.ListField()
