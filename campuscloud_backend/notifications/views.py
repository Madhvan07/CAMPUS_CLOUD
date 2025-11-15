from django.shortcuts import render
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.utils import timezone
from .models import Notification, UserNotification, NotificationTemplate
from .serializers import (
    NotificationSerializer, NotificationCreateSerializer, UserNotificationSerializer,
    NotificationAnalyticsSerializer
)
from accounts.models import UserProfile

class NotificationListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        if profile.role == 'admin':
            return Notification.objects.all()
        elif profile.role == 'hod':
            # HOD can see notifications for their department and general notifications
            department = profile.department_hod.first()
            if department:
                return Notification.objects.filter(
                    Q(target_department=department) | 
                    Q(target_audience_role__in=['hod', 'teacher', 'student']) |
                    Q(target_audience_role__isnull=True)
                )
        elif profile.role == 'teacher':
            # Teachers can see notifications for their role and general notifications
            return Notification.objects.filter(
                Q(target_audience_role='teacher') |
                Q(target_audience_role='student') |
                Q(target_audience_role__isnull=True)
            )
        elif profile.role == 'student':
            # Students can see notifications for their role and general notifications
            return Notification.objects.filter(
                Q(target_audience_role='student') |
                Q(target_audience_role__isnull=True)
            )
        
        return Notification.objects.none()
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return NotificationCreateSerializer
        return NotificationSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user.profile)

class NotificationDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer
    queryset = Notification.objects.all()

class NotificationCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationCreateSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user.profile)

class UserNotificationListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserNotificationSerializer
    
    def get_queryset(self):
        return UserNotification.objects.filter(
            user=self.request.user.profile
        ).order_by('-created_at')

class MarkNotificationReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, pk):
        try:
            user_notification = UserNotification.objects.get(
                id=pk, 
                user=request.user.profile
            )
            user_notification.mark_as_read()
            serializer = UserNotificationSerializer(user_notification)
            return Response(serializer.data)
        except UserNotification.DoesNotExist:
            return Response(
                {'error': 'Notification not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

class NotificationAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        profile = user.profile
        
        # Get user notifications
        user_notifications = UserNotification.objects.filter(user=profile)
        
        # Calculate analytics
        total_notifications = user_notifications.count()
        unread_notifications = user_notifications.filter(is_read=False).count()
        
        # Notification types distribution
        notification_types = {}
        for notification in user_notifications:
            notification_type = notification.notification.notification_type
            if notification_type in notification_types:
                notification_types[notification_type] += 1
            else:
                notification_types[notification_type] = 1
        
        # Recent notifications
        recent_notifications = user_notifications[:10]
        
        analytics_data = {
            'total_notifications': total_notifications,
            'unread_notifications': unread_notifications,
            'notification_types': notification_types,
            'recent_notifications': recent_notifications,
        }
        
        serializer = NotificationAnalyticsSerializer(analytics_data)
        return Response(serializer.data)

class SendNotificationView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        user = request.user
        profile = user.profile
        
        # Only admin, HOD, and teachers can send notifications
        if profile.role not in ['admin', 'hod', 'teacher']:
            return Response(
                {'error': 'You do not have permission to send notifications'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        title = request.data.get('title')
        content = request.data.get('content')
        notification_type = request.data.get('notification_type', 'announcement')
        priority = request.data.get('priority', 'medium')
        target_audience_role = request.data.get('target_audience_role')
        target_department_id = request.data.get('target_department_id')
        
        if not title or not content:
            return Response(
                {'error': 'Title and content are required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Create notification
            notification_data = {
                'title': title,
                'content': content,
                'notification_type': notification_type,
                'priority': priority,
                'created_by': profile,
                'target_audience_role': target_audience_role,
            }
            
            if target_department_id:
                from accounts.models import Department
                department = Department.objects.get(id=target_department_id)
                notification_data['target_department'] = department
            
            notification = Notification.objects.create(**notification_data)
            
            # Create user notifications for target audience
            target_users = UserProfile.objects.all()
            
            if target_audience_role:
                target_users = target_users.filter(role=target_audience_role)
            
            if target_department_id:
                target_users = target_users.filter(
                    student_profile__department_id=target_department_id
                )
            
            # Create UserNotification for each target user
            user_notifications = []
            for user_profile in target_users:
                user_notifications.append(
                    UserNotification(
                        user=user_profile,
                        notification=notification
                    )
                )
            
            UserNotification.objects.bulk_create(user_notifications)
            
            serializer = NotificationSerializer(notification)
            return Response(serializer.data)
            
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_400_BAD_REQUEST
            )
