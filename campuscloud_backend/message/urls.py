from django.urls import path
from .views import (
    MessageListView, MessageDetailView, MessageCreateView,
    MessageThreadListView, MessageInboxView, SendMessageView, MarkMessageReadView,
    StudentMessagesView
)

urlpatterns = [
    path('', MessageListView.as_view(), name='message_list'),
    path('<int:pk>/', MessageDetailView.as_view(), name='message_detail'),
    path('create/', MessageCreateView.as_view(), name='message_create'),
    path('threads/', MessageThreadListView.as_view(), name='message_thread_list'),
    path('inbox/', MessageInboxView.as_view(), name='message_inbox'),
    path('send/', SendMessageView.as_view(), name='send_message'),
    path('<int:pk>/read/', MarkMessageReadView.as_view(), name='mark_message_read'),
    path('student-messages/', StudentMessagesView.as_view(), name='student_messages'),
]
