from django.shortcuts import render
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.utils import timezone
from datetime import datetime, timedelta
from .models import LeaveRequest, LeaveBalance
from .serializers import (
    LeaveRequestSerializer, LeaveRequestCreateSerializer, 
    LeaveRequestUpdateSerializer, LeaveBalanceSerializer, LeaveAnalyticsSerializer
)
from accounts.models import UserProfile

class LeaveRequestListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LeaveRequestSerializer
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        if profile.role == 'admin':
            return LeaveRequest.objects.all()
        elif profile.role == 'hod':
            department = profile.department_hod.first()
            if department:
                return LeaveRequest.objects.filter(
                    applicant__student_profile__department=department
                )
        elif profile.role == 'teacher':
            # Teachers can only see their own requests
            return LeaveRequest.objects.filter(applicant=profile)
        elif profile.role == 'student':
            return LeaveRequest.objects.filter(applicant=profile)
        
        return LeaveRequest.objects.none()
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return LeaveRequestCreateSerializer
        return LeaveRequestSerializer
    
    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user.profile)

class LeaveRequestDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LeaveRequestSerializer
    queryset = LeaveRequest.objects.all()

class LeaveRequestApprovalView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, pk):
        user = request.user
        profile = user.profile
        
        # Only HODs can approve leaves
        if profile.role != 'hod':
            return Response(
                {'error': 'Only HODs can approve leave requests'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            leave_request = LeaveRequest.objects.get(id=pk)
            
            # Check if HOD has permission to approve this leave (from their department)
            department = profile.department_hod.first()
            if not department or leave_request.applicant.student_profile.department != department:
                return Response(
                    {'error': 'You can only approve leaves from your department'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            action = request.data.get('action')  # 'approve' or 'reject'
            remarks = request.data.get('remarks', '')
            
            if action == 'approve':
                leave_request.status = 'approved'
                leave_request.approver = profile
                leave_request.approval_date = timezone.now()
                leave_request.remarks = remarks
                leave_request.save()
                
                # Update leave balance
                try:
                    balance = leave_request.applicant.leave_balance
                    balance.update_balance(leave_request.leave_type, leave_request.total_days)
                except:
                    pass  # Leave balance might not exist
                
            elif action == 'reject':
                leave_request.status = 'rejected'
                leave_request.approver = profile
                leave_request.approval_date = timezone.now()
                leave_request.remarks = remarks
                leave_request.save()
            else:
                return Response(
                    {'error': 'Invalid action. Use "approve" or "reject"'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            serializer = LeaveRequestSerializer(leave_request)
            return Response(serializer.data)
            
        except LeaveRequest.DoesNotExist:
            return Response(
                {'error': 'Leave request not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

class LeaveBalanceView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LeaveBalanceSerializer
    
    def get_object(self):
        return self.request.user.profile.leave_balance

class LeaveAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        profile = user.profile
        
        # Get date range from query params
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        
        if start_date:
            start_date = datetime.strptime(start_date, '%Y-%m-%d').date()
        else:
            start_date = timezone.now().date() - timedelta(days=30)
        
        if end_date:
            end_date = datetime.strptime(end_date, '%Y-%m-%d').date()
        else:
            end_date = timezone.now().date()
        
        # Get leave data based on role
        if profile.role == 'admin':
            leave_data = LeaveRequest.objects.filter(
                created_at__date__range=[start_date, end_date]
            )
        elif profile.role == 'hod':
            department = profile.department_hod.first()
            if department:
                leave_data = LeaveRequest.objects.filter(
                    applicant__student_profile__department=department,
                    created_at__date__range=[start_date, end_date]
                )
        elif profile.role == 'teacher':
            leave_data = LeaveRequest.objects.filter(
                applicant=profile,
                created_at__date__range=[start_date, end_date]
            )
        elif profile.role == 'student':
            leave_data = LeaveRequest.objects.filter(
                applicant=profile,
                created_at__date__range=[start_date, end_date]
            )
        else:
            leave_data = LeaveRequest.objects.none()
        
        # Calculate analytics
        total_requests = leave_data.count()
        pending_requests = leave_data.filter(status='pending').count()
        approved_requests = leave_data.filter(status='approved').count()
        rejected_requests = leave_data.filter(status='rejected').count()
        
        # Leave type distribution
        leave_type_distribution = {}
        for leave_type in ['sick', 'casual', 'annual', 'emergency', 'other']:
            count = leave_data.filter(leave_type=leave_type).count()
            if count > 0:
                leave_type_distribution[leave_type] = count
        
        # Monthly trends
        monthly_trends = []
        current_date = start_date
        while current_date <= end_date:
            month_leaves = leave_data.filter(
                created_at__year=current_date.year,
                created_at__month=current_date.month
            )
            month_total = month_leaves.count()
            month_approved = month_leaves.filter(status='approved').count()
            month_rejected = month_leaves.filter(status='rejected').count()
            
            if month_total > 0:
                monthly_trends.append({
                    'month': current_date.strftime('%B %Y'),
                    'total': month_total,
                    'approved': month_approved,
                    'rejected': month_rejected,
                    'pending': month_total - month_approved - month_rejected
                })
            
            current_date = (current_date.replace(day=1) + timedelta(days=32)).replace(day=1)
        
        analytics_data = {
            'total_requests': total_requests,
            'pending_requests': pending_requests,
            'approved_requests': approved_requests,
            'rejected_requests': rejected_requests,
            'leave_type_distribution': leave_type_distribution,
            'monthly_trends': monthly_trends,
        }
        
        serializer = LeaveAnalyticsSerializer(analytics_data)
        return Response(serializer.data)

class PendingLeaveRequestsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LeaveRequestSerializer
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        if profile.role == 'admin':
            return LeaveRequest.objects.filter(status='pending')
        elif profile.role == 'hod':
            department = profile.department_hod.first()
            if department:
                return LeaveRequest.objects.filter(
                    applicant__student_profile__department=department,
                    status='pending'
                )
        
        return LeaveRequest.objects.none()
