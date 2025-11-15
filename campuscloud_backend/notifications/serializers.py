from rest_framework import serializers
from .models import Notification, UserNotification, NotificationTemplate
from accounts.serializers import UserProfileSerializer, DepartmentSerializer

class NotificationSerializer(serializers.ModelSerializer):
    created_by = UserProfileSerializer(read_only=True)
    target_department = DepartmentSerializer(read_only=True)
    
    class Meta:
        model = Notification
        fields = ['id', 'title', 'content', 'notification_type', 'priority', 'created_by', 'target_audience_role', 'target_department', 'is_active', 'created_at']

class NotificationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['title', 'content', 'notification_type', 'priority', 'target_audience_role', 'target_department']

class UserNotificationSerializer(serializers.ModelSerializer):
    notification = NotificationSerializer(read_only=True)
    user = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = UserNotification
        fields = ['id', 'notification', 'user', 'is_read', 'read_at', 'created_at']

class NotificationTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationTemplate
        fields = ['id', 'name', 'title_template', 'content_template', 'notification_type', 'is_active', 'created_at']

class NotificationAnalyticsSerializer(serializers.Serializer):
    total_notifications = serializers.IntegerField()
    unread_notifications = serializers.IntegerField()
    notification_types = serializers.DictField()
    recent_notifications = NotificationSerializer(many=True)
