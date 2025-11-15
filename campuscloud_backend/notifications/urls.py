from django.urls import path
from .views import (
    NotificationListView, NotificationDetailView, NotificationCreateView,
    UserNotificationListView, NotificationAnalyticsView, MarkNotificationReadView, SendNotificationView
)

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification_list'),
    path('<int:pk>/', NotificationDetailView.as_view(), name='notification_detail'),
    path('create/', NotificationCreateView.as_view(), name='notification_create'),
    path('user/', UserNotificationListView.as_view(), name='user_notification_list'),
    path('analytics/', NotificationAnalyticsView.as_view(), name='notification_analytics'),
    path('<int:pk>/read/', MarkNotificationReadView.as_view(), name='mark_notification_read'),
    path('send/', SendNotificationView.as_view(), name='send_notification'),
]
