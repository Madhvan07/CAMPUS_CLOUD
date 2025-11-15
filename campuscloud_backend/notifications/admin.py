from django.contrib import admin
from .models import Notification, UserNotification, NotificationTemplate

class NotificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'notification_type', 'priority', 'created_by', 'target_audience_role', 'is_active', 'created_at')
    list_filter = ('notification_type', 'priority', 'target_audience_role', 'is_active', 'created_at')
    search_fields = ('title', 'content', 'created_by__user_profile__user__username')
    date_hierarchy = 'created_at'
    list_select_related = ('created_by', 'target_department')

class UserNotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'notification_title', 'is_read', 'created_at')
    list_filter = ('is_read', 'created_at')
    search_fields = ('user__user_profile__user__username', 'notification__title')
    date_hierarchy = 'created_at'
    list_select_related = ('user', 'notification')
    readonly_fields = ('read_at',)
    
    def notification_title(self, obj):
        return obj.notification.title
    notification_title.short_description = 'Notification'

class NotificationTemplateAdmin(admin.ModelAdmin):
    list_display = ('name', 'notification_type', 'is_active', 'created_at')
    list_filter = ('notification_type', 'is_active', 'created_at')
    search_fields = ('name', 'title_template', 'content_template')

admin.site.register(Notification, NotificationAdmin)
admin.site.register(UserNotification, UserNotificationAdmin)
admin.site.register(NotificationTemplate, NotificationTemplateAdmin)
